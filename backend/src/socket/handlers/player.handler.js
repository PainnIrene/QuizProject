// src/socket/handlers/player.handler.js

import {
  getGameByRoomCode,
  deleteGameRoom,
  getActivePlayerCount,
} from "../services/game.service.js";
import { isHost } from "../../utils/permissions.js";
import { showQuestionResult } from "../services/question.service.js";
import { userSocketMap } from "../store/socketStore.js";

export const registerPlayerHandlers = (socket, io) => {
  socket.on("user-connected", ({ userId }) => {
    userSocketMap.set(userId, socket.id);
    socket.userId = userId;
  });

  socket.on(
    "join-room",
    ({ roomCode, playerId, playerInfo, timePerQuestion }) => {
      try {
        const game = getGameByRoomCode(roomCode);
        if (!game) throw new Error("Game not found");

        if (socket.roomCode && socket.roomCode !== roomCode) {
          socket.leave(socket.roomCode);
        }
        game.players.set(playerId, {
          ...playerInfo,
          id: playerId,
          isHost: playerId === game.hostId,
        });

        socket.join(roomCode);
        socket.userId = playerId;
        socket.roomCode = roomCode;

        io.to(roomCode).emit("room-update", {
          hostId: game.hostId,
          players: Array.from(game.players.values()),
          timePerQuestion: game.timePerQuestion,
          phase: game.phase,
        });

        if (game.quizId) {
          socket.emit("quiz-selected", {
            _id: game.quizId,
            title: game.quizTitle || "Quiz",
            description: game.quizDescription || "",
            difficulty: game.quizDifficulty || "medium",
            questionCount: game.questions.length,
            questions: game.questions,
          });
        }
      } catch (error) {
        console.error("[Socket] Error joining room:", error);
        socket.emit("game-error", { message: error.message });
      }
    }
  );

  socket.on("update-display-name", ({ roomCode, playerId, newDisplayName }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) throw new Error("Game not found");
      if (socket.userId !== playerId) {
        return socket.emit("game-error", {
          message: "You can only change your own display name",
        });
      }

      const player = game.players.get(playerId);
      if (!player) throw new Error("Player not found");

      player.displayName = newDisplayName;
      game.players.set(playerId, player);

      io.to(roomCode).emit("room-update", {
        hostId: game.hostId,
        players: Array.from(game.players.values()),
      });
    } catch (error) {
      console.error("[Socket] Error updating display name:", error);
      socket.emit("game-error", { message: error.message });
    }
  });

  socket.on("update-avatar", ({ roomCode, playerId, newAvatar }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) throw new Error("Game not found");
      if (socket.userId !== playerId) {
        return socket.emit("game-error", {
          message: "You can only change your own avatar",
        });
      }

      const player = game.players.get(playerId);
      if (!player) throw new Error("Player not found");

      player.avatar = newAvatar;
      game.players.set(playerId, player);

      console.log(
        `[DEBUG] Avatar updated for player ${playerId}: ${newAvatar}`
      );
      console.log(`[DEBUG] All players:`, Array.from(game.players.values()));

      // Chỉ emit room-update với data đã được cập nhật
      io.to(roomCode).emit("room-update", {
        hostId: game.hostId,
        players: Array.from(game.players.values()),
      });

      // Emit avatar-updated để client có thể xử lý UI đặc biệt
      io.to(roomCode).emit("avatar-updated", { playerId, newAvatar });
    } catch (error) {
      console.error("[Socket] Error updating avatar:", error);
      socket.emit("game-error", { message: error.message });
    }
  });

  socket.on("kick-player", ({ roomCode, playerId }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) return;

      if (!isHost(game, socket)) {
        return socket.emit("game-error", {
          message: "Only host can kick players",
        });
      }
      if (!playerId || !game.players.has(playerId)) {
        console.warn(
          `❌ Không tìm thấy playerId hoặc player không tồn tại:`,
          playerId
        );
        return; // bỏ qua nếu không hợp lệ
      }
      game.players.delete(playerId);
      const targetSocketId = userSocketMap.get(playerId);
      if (targetSocketId) {
        io.to(targetSocketId).emit("kicked");
      }

      io.to(roomCode).emit("room-update", {
        hostId: game.hostId,
        players: Array.from(game.players.values()),
      });
    } catch (error) {
      console.error("[Socket] Error kicking player:", error);
    }
  });

  socket.on("leave-room", ({ roomCode, playerId }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) return;

      if (playerId === game.hostId) {
        io.to(roomCode).emit("host-left");
        deleteGameRoom(roomCode);
      } else {
        game.players.delete(playerId);
        userSocketMap.delete(playerId);

        io.to(roomCode).emit("room-update", {
          hostId: game.hostId,
          players: Array.from(game.players.values()),
        });

        io.to(roomCode).emit("player-left", {
          playerId,
          reason: "left",
        });
      }

      socket.leave(roomCode);
    } catch (error) {
      console.error("[Socket] Error handling leave-room:", error);
    }
  });
  socket.on("submit-answer", ({ roomCode, playerId, answer }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) return;

      // Kiểm tra player tồn tại
      const player = game.players.get(playerId);
      if (!playerId || !player) {
        console.warn(
          `❌ Không tìm thấy playerId hoặc player không tồn tại:`,
          playerId
        );
        return;
      }

      // Đánh dấu là đã trả lời
      game.answers[playerId] = answer;
      player.hasAnswered = true;

      // Tính số player đang online
      const activePlayerCount = getActivePlayerCount(game);
      const answeredCount = Object.keys(game.answers).length;

      console.log(
        `[Answer] ${playerId} submitted. ${answeredCount}/${activePlayerCount} active answered.`
      );

      // Nếu tất cả player đang online đã trả lời
      if (answeredCount === activePlayerCount) {
        clearInterval(game.timer);
        game.timer = null;

        if (!game.hasShownResult) {
          game.hasShownResult = true;
          showQuestionResult(io, roomCode);
        }
      }
    } catch (error) {
      console.error("[Socket] Submit answer error:", error);
    }
  });
  socket.on("update-time-setting", ({ roomCode, timePerQuestion }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) return;

      if (socket.userId !== game.hostId) {
        return socket.emit("game-error", {
          message: "Only the host can change the time setting.",
        });
      }

      game.timePerQuestion = timePerQuestion;

      io.to(roomCode).emit("time-setting-updated", {
        timePerQuestion,
      });
    } catch (error) {
      console.error("[Socket] Error updating time setting:", error);
      socket.emit("game-error", { message: error.message });
    }
  });
  socket.on("rejoin-room", ({ roomCode, playerId }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) throw new Error("Game not found");

      const player = game.players.get(playerId);
      if (!player) throw new Error("Player not found in room");

      // Cập nhật lại socket mapping & room
      userSocketMap.set(playerId, socket.id);
      socket.userId = playerId;
      socket.roomCode = roomCode;
      socket.join(roomCode);

      console.log(`[Socket] Player ${playerId} rejoined room ${roomCode}`);

      // Gửi lại thông tin phòng cho client vừa reconnect
      socket.emit("room-update", {
        hostId: game.hostId,
        players: Array.from(game.players.values()),
        timePerQuestion: game.timePerQuestion,
      });

      // Gửi lại quiz nếu có
      if (game.quizId) {
        socket.emit("quiz-selected", {
          _id: game.quizId,
          title: game.quizTitle || "Quiz",
          description: game.quizDescription || "",
          difficulty: game.quizDifficulty || "medium",
          questionCount: game.questions.length,
          questions: game.questions,
        });
      }

      // Nếu game đang diễn ra, gửi lại sự kiện game-started
      if (game.isStarted) {
        socket.emit("game-started");
      }

      // Nếu đang chơi, gửi lại câu hỏi hiện tại
      if (
        game.phase === "question" &&
        game.currentQuestionIndex !== undefined
      ) {
        socket.emit("question", {
          questionNumber: game.currentQuestionIndex + 1,
          totalQuestions: game.questions.length,
          question: game.questions[game.currentQuestionIndex],
          timeLeft: game.timeLeft || game.timePerQuestion,
        });
      }
    } catch (error) {
      console.error("[Socket] Error in rejoin-room:", error);
      socket.emit("game-error", { message: error.message });
    }
  });
};
