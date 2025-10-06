// src/socket/services/question.service.js

import QuizSet from "../../models/QuizSet.js";
import {
  getGameByRoomCode,
  deleteGameRoom,
  setGamePhase,
} from "./game.service.js";
export const startCountdown = (io, roomCode) => {
  const game = getGameByRoomCode(roomCode);
  if (!game) return;

  setGamePhase(roomCode, "countdown");
  io.to(roomCode).emit("game-countdown");

  let count = 4;
  game.countdown = {
    isRunning: true,
    count,
    interval: setInterval(() => {
      if (count >= 0) {
        game.countdown.count = count;
        io.to(roomCode).emit("countdown-update", { count });
        count--;
      } else {
        clearInterval(game.countdown.interval);
        game.countdown = { isRunning: false, count: null, interval: null };

        // delay 100ms tránh race condition
        setTimeout(() => {
          startQuestion(io, roomCode);
        }, 100);
      }
    }, 1000),
  };
};

export const startQuestion = (io, roomCode) => {
  const game = getGameByRoomCode(roomCode);
  if (!game) return;

  game.currentQuestionIndex++;
  if (game.currentQuestionIndex >= game.questions.length) {
    return endGame(io, roomCode);
  }

  setGamePhase(roomCode, "question");

  const currentQuestion = game.questions[game.currentQuestionIndex];
  if (!currentQuestion) {
    console.error("[Game] currentQuestion is undefined", {
      roomCode,
      index: game.currentQuestionIndex,
      total: game.questions.length,
    });
    return;
  }
  game.answers = {};
  game.timeLeft = game.timePerQuestion;

  game.players.forEach((p) => (p.hasAnswered = false));
  game.hasShownResult = false;

  io.to(roomCode).emit("question", {
    question: currentQuestion,
    questionNumber: game.currentQuestionIndex + 1,
    totalQuestions: game.questions.length,
    timeLeft: game.timeLeft,
  });

  if (game.timer) clearInterval(game.timer);
  if (game.explanationTimer) clearInterval(game.explanationTimer);
  if (game.scoreboardTimer) clearInterval(game.scoreboardTimer);

  game.timer = setInterval(() => {
    game.timeLeft--;
    io.to(roomCode).emit("time-update", {
      phase: "playing",
      timeLeft: game.timeLeft,
      totalTime: game.timePerQuestion,
    });

    if (game.timeLeft <= 0) {
      clearInterval(game.timer);
      game.timer = null;
      if (!game.hasShownResult) {
        game.hasShownResult = true;
        showQuestionResult(io, roomCode);
      }
    }
  }, 1000);
};

export const showQuestionResult = (io, roomCode) => {
  const game = getGameByRoomCode(roomCode);
  if (!game) return;

  setGamePhase(roomCode, "result");

  const currentQuestion = game.questions[game.currentQuestionIndex];
  if (!currentQuestion) {
    console.error("[showQuestionResult] ❌ currentQuestion is undefined!", {
      currentIndex: game.currentQuestionIndex,
      total: game.questions.length,
    });
    return;
  }
  const correctAnswer = currentQuestion.correctAnswer;

  const scoresArray = Object.entries(game.answers)
    .map(([playerId, answer]) => {
      const player = game.players.get(playerId);
      if (!player) {
        console.warn(
          `[Game] player không tồn tại trong game.players: ${playerId}`
        );
        return null; // bỏ qua player ma
      }
      const isCorrect = answer === correctAnswer;
      const timeBonus = isCorrect ? game.timeLeft : 0;
      const pointsEarned = isCorrect ? 1000 + timeBonus * 100 : 0;

      const oldScore = game.scores.get(playerId) || 0;
      game.scores.set(playerId, oldScore + pointsEarned);

      return {
        playerId,
        playerName: player?.displayName || "Unknown",
        score: game.scores.get(playerId),
        pointsEarned,
      };
    })
    .filter(Boolean);

  io.to(roomCode).emit("question-result", {
    correctAnswer,
    answers: game.answers,
    scores: scoresArray,
  });

  // Start explanation countdown timer
  const explanationTime =
    game.explanationTime !== undefined ? game.explanationTime : 5;
  game.timeLeft = explanationTime;
  setGamePhase(roomCode, "explanation");

  io.to(roomCode).emit("time-update", {
    phase: "explanation",
    timeLeft: game.timeLeft,
    totalTime: explanationTime,
  });

  // Clear any existing timer
  if (game.explanationTimer) clearInterval(game.explanationTimer);

  // Start explanation countdown
  game.explanationTimer = setInterval(() => {
    game.timeLeft--;
    io.to(roomCode).emit("time-update", {
      phase: "explanation",
      timeLeft: game.timeLeft,
      totalTime: explanationTime,
    });

    if (game.timeLeft <= 0) {
      clearInterval(game.explanationTimer);
      game.explanationTimer = null;
      showScoreboard(io, roomCode);
    }
  }, 1000);
};

export const showScoreboard = async (io, roomCode) => {
  const game = getGameByRoomCode(roomCode);
  if (!game) return;

  setGamePhase(roomCode, "scoreboard");

  const scoreObject = {};
  game.scores.forEach((score, playerId) => {
    const player = game.players.get(playerId);
    if (!player?.isDisconnected) {
      scoreObject[playerId] = score;
    }
  });

  const isGameEnd = game.currentQuestionIndex === game.questions.length - 1;

  io.to(roomCode).emit("scoreboard", {
    scores: scoreObject,
    isGameEnd,
  });

  if (isGameEnd && game.quizId) {
    await QuizSet.increasePlayCount(game.quizId);
  }

  if (!isGameEnd) {
    const scoreboardTime = game.scoreboardDisplayTime ?? 5;
    game.timeLeft = scoreboardTime;

    io.to(roomCode).emit("time-update", {
      phase: "scoreboard",
      timeLeft: game.timeLeft,
      totalTime: scoreboardTime,
    });

    // Clear any existing scoreboard timer
    if (game.scoreboardTimer) clearInterval(game.scoreboardTimer);

    // Start scoreboard countdown
    game.scoreboardTimer = setInterval(() => {
      game.timeLeft--;
      io.to(roomCode).emit("time-update", {
        phase: "scoreboard",
        timeLeft: game.timeLeft,
        totalTime: scoreboardTime,
      });

      if (game.timeLeft <= 0) {
        clearInterval(game.scoreboardTimer);
        game.scoreboardTimer = null;
        startQuestion(io, roomCode);
      }
    }, 1000);
  }
};

export const endGame = (io, roomCode) => {
  const game = getGameByRoomCode(roomCode);
  if (!game) return;

  // Clear all timers
  if (game.timer) clearInterval(game.timer);
  if (game.explanationTimer) clearInterval(game.explanationTimer);
  if (game.scoreboardTimer) clearInterval(game.scoreboardTimer);

  console.log(game);
  setGamePhase(roomCode, "end");
  const finalScores = {};
  game.scores.forEach((score, playerId) => {
    const player = game.players.get(playerId);
    if (!player?.isDisconnected) {
      finalScores[playerId] = score;
    }
  });

  io.to(roomCode).emit("game-end", { finalScores });
  setTimeout(() => {
    deleteGameRoom(roomCode);
  }, 60000);
};
