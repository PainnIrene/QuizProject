// src/socket/handlers/room.handler.js

import { getGameByRoomCode } from "../services/game.service.js";

export const registerRoomHandlers = (socket, io) => {
  socket.on("reconnect-attempt", ({ roomCode, playerId, playerInfo }) => {
    try {
      console.log("[Reconnect] Received:", { roomCode, playerId, playerInfo });

      const game = getGameByRoomCode(roomCode);
      if (!game) {
        return;
      }

      // Cập nhật player data với thông tin mới (bao gồm avatarUrl)
      if (playerInfo && game.players.has(playerId)) {
        const existingPlayer = game.players.get(playerId);
        game.players.set(playerId, {
          ...existingPlayer,
          ...playerInfo,
          isHost: playerId === game.hostId,
        });
      }

      socket.join(roomCode);
      socket.userId = playerId;
      socket.roomCode = roomCode;

      // Gửi lại danh sách người chơi
      socket.emit("room-update", {
        hostId: game.hostId,
        players: Array.from(game.players.values()),
      });

      // Gửi lại countdown nếu đang diễn ra
      if (game.countdown?.isRunning) {
        socket.emit("game-countdown");
        socket.emit("countdown-update", { count: game.countdown.count });
      }

      // Nếu đang trong game
      if (game.isStarted) {
        const question = game.questions[game.currentQuestionIndex];

        if (game.currentQuestionIndex >= 0 && question) {
          socket.emit("question", {
            question,
            questionNumber: game.currentQuestionIndex + 1,
            totalQuestions: game.questions.length,
            timeLeft: game.timeLeft,
          });
        }

        // Gửi lại scoreboard
        if (game.currentQuestionIndex >= 0) {
          socket.emit("scoreboard", {
            scores: Object.fromEntries(game.scores),
            isGameEnd: game.currentQuestionIndex === game.questions.length - 1,
          });
        }

        // Nếu người chơi đã trả lời nhưng chưa nhận kết quả
        const hasSubmitted = game.answers?.[playerId] !== undefined;
        const player = game.players.get(playerId);

        if (game.phase === "result" && hasSubmitted && player?.hasAnswered) {
          const correctAnswer = question.correctAnswer;
          const options = question.options;
          const score = game.scores.get(playerId) || 0;

          socket.emit("question-result", {
            correctAnswer,
            answers: game.answers,
            options,
            scores: [
              {
                playerId,
                playerName: player.displayName,
                score,
                pointsEarned:
                  game.answers[playerId] === correctAnswer
                    ? 1000 + game.timeLeft * 100
                    : 0,
              },
            ],
          });
        }
      }

      console.log(
        `[Socket] Player ${playerId} reconnected to room ${roomCode}`
      );
    } catch (error) {
      console.error("[Socket] Reconnect error:", error);
      socket.emit("reconnect-error", { message: error.message });
    }
  });
};
