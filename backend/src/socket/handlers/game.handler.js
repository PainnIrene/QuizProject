// src/socket/handlers/game.handler.js

import { createGameRoom, getGameByRoomCode } from "../services/game.service.js";
import { isHost } from "../../utils/permissions.js";
import { startCountdown } from "../services/question.service.js";
import QuizSet from "../../models/QuizSet.js";

export const registerGameHandlers = (socket, io) => {
  socket.on("create-room", ({ hostId, hostInfo }) => {
    try {
      socket.leaveAll();
      const { roomCode, game } = createGameRoom(hostId, hostInfo);
      socket.userId = hostId;
      socket.join(roomCode);
      socket.emit("room-created", { roomCode, success: true });

      io.to(roomCode).emit("room-update", {
        hostId,
        hostInfo: game.hostInfo,
        players: Array.from(game.players.values()),
      });
    } catch (error) {
      console.error("[Socket] Error creating room:", error);
      socket.emit("room-created", { success: false, message: error.message });
    }
  });

  socket.on("select-quiz", ({ roomCode, quizId, quizData }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) throw new Error("Game not found");
      if (!isHost(game, socket)) throw new Error("Only host can select quiz");

      if (!quizData?.questions?.length) throw new Error("Invalid quiz data");

      game.quizId = quizId;
      game.quizTitle = quizData.title;
      game.quizDescription = quizData.description;
      game.quizDifficulty = quizData.difficulty;
      game.questions = quizData.questions;

      io.to(roomCode).emit("quiz-selected", {
        _id: quizId,
        title: quizData.title,
        description: quizData.description,
        questionCount: quizData.questions.length,
        questions: quizData.questions,
      });
    } catch (error) {
      console.error("[Socket] Error selecting quiz:", error);
      socket.emit("game-error", { message: error.message });
    }
  });

  socket.on("initialize-game", async ({ roomCode, quizId }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) throw new Error("Game not found");

      const quiz = await QuizSet.findById(quizId).populate("questions").exec();
      if (!quiz || !quiz.questions?.length) {
        throw new Error("Quiz not found or has no questions");
      }

      game.quizId = quizId;
      game.questions = quiz.questions.map((q) => ({
        text: q.text,
        options: q.options,
        correctAnswer: q.correctAnswer,
      }));

      socket.emit("game-initialized", {
        success: true,
        questionCount: game.questions.length,
      });
    } catch (error) {
      console.error("[Socket] Game init error:", error);
      socket.emit("game-initialized", {
        success: false,
        message: error.message,
      });
    }
  });

  socket.on(
    "start-game",
    ({
      roomCode,
      questions,
      timePerQuestion,
      players,
      explanationTime,
      scoreboardDisplayTime,
    }) => {
      try {
        const game = getGameByRoomCode(roomCode);
        if (!game) throw new Error("Game not found");
        if (!isHost(game, socket))
          throw new Error("Only host can start the game");
        if (!Array.isArray(questions) || questions.length === 0) {
          throw new Error("No questions provided");
        }
        game.questions = questions;
        game.currentQuestionIndex = -1;
        game.isStarted = true;
        game.answers = {};
        game.timeLeft = timePerQuestion;
        game.timePerQuestion = timePerQuestion ?? 15;
        game.explanationTime = explanationTime ?? 5;
        game.scoreboardDisplayTime = scoreboardDisplayTime ?? 5;
        game.scores = new Map();
        game.players.forEach((p) => {
          p.hasAnswered = false;
          game.scores.set(p.id, 0);
        });

        io.to(roomCode).emit("game-started");
        startCountdown(io, roomCode);
      } catch (error) {
        console.error("[Socket] Start game error:", error);
        socket.emit("game-error", { message: error.message });
      }
    }
  );
};
