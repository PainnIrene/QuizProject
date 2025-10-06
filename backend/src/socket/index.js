// src/socket/index.js

import { registerGameHandlers } from "./handlers/game.handler.js";
import { registerPlayerHandlers } from "./handlers/player.handler.js";
import { registerRoomHandlers } from "./handlers/room.handler.js";
import { registerSettingsHandlers } from "./handlers/settings.handler.js";
import { getGameByRoomCode, deleteGameRoom } from "./services/game.service.js";
import { userSocketMap } from "./store/socketStore.js";
export const setupSocketServer = (io) => {
  io.on("connection", (socket) => {
    console.log("[Socket] Client connected:", socket.id);

    registerGameHandlers(socket, io);
    registerPlayerHandlers(socket, io);
    registerRoomHandlers(socket, io);
    registerSettingsHandlers(socket, io);
    socket.on("disconnect", () => {
      console.log("[Socket] Client disconnected:", socket.id);

      const userId = socket.userId;
      const roomCode = socket.roomCode;

      // Cleanup userSocketMap regardless of room status
      if (userId) {
        userSocketMap.delete(userId);
        console.log(`[Cleanup] Removed userId ${userId} from userSocketMap`);
      }

      if (!roomCode) return;

      const game = getGameByRoomCode(roomCode);
      if (!game) return;

      const player = game.players.get(userId);
      if (player) {
        player.isDisconnected = true;
      }

      // Nếu là host => xoá room
      if (userId === game.hostId) {
        io.to(roomCode).emit("host-left");
        deleteGameRoom(roomCode);
        console.log(`[Room] Host disconnected — room ${roomCode} closed.`);
      } else {
        // Nếu là player thường
        io.to(roomCode).emit("room-update", {
          hostId: game.hostId,
          players: Array.from(game.players.values()),
        });

        io.to(roomCode).emit("player-left", {
          playerId: userId,
          reason: "disconnected",
        });

        console.log(
          `[Room] Player ${userId} disconnected from room ${roomCode}`
        );
      }
      socket.leave(roomCode);
    });
  });
};
