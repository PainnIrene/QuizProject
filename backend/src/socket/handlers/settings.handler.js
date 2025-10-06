// src/socket/handlers/settings.handler.js
import { getGameByRoomCode } from "../services/game.service.js";

export const registerSettingsHandlers = (socket, io) => {
  socket.on("update-room-settings", ({ roomCode, settings }) => {
    try {
      const game = getGameByRoomCode(roomCode);
      if (!game) throw new Error("Game not found");

      if (socket.userId !== game.hostId) {
        return socket.emit("game-error", {
          message: "Only host can change settings",
        });
      }

      console.log("Settings received:", settings);
      const { timePerQuestion, explanationTime, scoreboardDisplayTime } =
        settings;

      if (timePerQuestion >= 5 && timePerQuestion <= 60)
        game.timePerQuestion = timePerQuestion;

      if (explanationTime >= 3 && explanationTime <= 15)
        game.explanationTime = explanationTime;

      if (scoreboardDisplayTime >= 0 && scoreboardDisplayTime <= 10)
        game.scoreboardDisplayTime = scoreboardDisplayTime;

      io.to(roomCode).emit("room-settings-updated", {
        timePerQuestion: game.timePerQuestion,
        explanationTime: game.explanationTime,
        scoreboardDisplayTime: game.scoreboardDisplayTime,
      });
    } catch (err) {
      console.error("[Socket] Error updating room settings:", err);
      socket.emit("game-error", { message: err.message });
    }
  });
};
