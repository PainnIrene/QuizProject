import { games, userSocketMap } from "../store/socketStore.js";
import { deleteGameRoom } from "./game.service.js";

/**
 * Game cleanup service to prevent memory leaks
 */
class GameCleanupService {
  constructor() {
    this.cleanupInterval = null;
    this.CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes
    this.INACTIVE_GAME_TIMEOUT = 30 * 60 * 1000; // 30 minutes
    this.EMPTY_GAME_TIMEOUT = 5 * 60 * 1000; // 5 minutes
  }

  /**
   * Start the cleanup service
   */
  start() {
    if (this.cleanupInterval) {
      console.log("⚠️ Cleanup service already running");
      return;
    }

    console.log("🧹 Starting game cleanup service...");
    this.cleanupInterval = setInterval(() => {
      this.performCleanup();
    }, this.CLEANUP_INTERVAL);

    // Also cleanup on process exit
    process.on("SIGINT", () => this.stop());
    process.on("SIGTERM", () => this.stop());
  }

  /**
   * Stop the cleanup service
   */
  stop() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log("🛑 Game cleanup service stopped");
    }

    // Cleanup all games
    this.cleanupAllGames();
  }

  /**
   * Perform cleanup of inactive games
   */
  performCleanup() {
    const now = Date.now();
    const gamesToCleanup = [];

    console.log(`🧹 Running cleanup... Current games: ${games.size}`);

    for (const [roomCode, game] of games.entries()) {
      const shouldCleanup = this.shouldCleanupGame(game, now);

      if (shouldCleanup.cleanup) {
        gamesToCleanup.push({ roomCode, reason: shouldCleanup.reason });
      }
    }

    // Cleanup identified games
    for (const { roomCode, reason } of gamesToCleanup) {
      console.log(`🗑️ Cleaning up room ${roomCode}: ${reason}`);
      deleteGameRoom(roomCode);
    }

    // Cleanup orphaned socket mappings
    this.cleanupOrphanedSockets();

    if (gamesToCleanup.length > 0) {
      console.log(
        `✅ Cleaned up ${gamesToCleanup.length} games. Remaining: ${games.size}`
      );
    }
  }

  /**
   * Check if a game should be cleaned up
   */
  shouldCleanupGame(game, now) {
    // Game has no players
    if (!game.players || game.players.size === 0) {
      return { cleanup: true, reason: "No players" };
    }

    // All players are disconnected
    const activePlayers = [...game.players.values()].filter(
      (p) => !p.isDisconnected
    );
    if (activePlayers.length === 0) {
      const lastActivity = game.lastActivity || game.createdAt || now;
      if (now - lastActivity > this.EMPTY_GAME_TIMEOUT) {
        return { cleanup: true, reason: "All players disconnected" };
      }
    }

    // Game has been inactive for too long
    if (
      game.lastActivity &&
      now - game.lastActivity > this.INACTIVE_GAME_TIMEOUT
    ) {
      return { cleanup: true, reason: "Inactive for too long" };
    }

    // Game is stuck in a phase
    if (game.phase && game.phaseStartTime) {
      const phaseTimeout = this.getPhaseTimeout(game.phase);
      if (now - game.phaseStartTime > phaseTimeout) {
        return { cleanup: true, reason: `Stuck in ${game.phase} phase` };
      }
    }

    return { cleanup: false };
  }

  /**
   * Get timeout for different game phases
   */
  getPhaseTimeout(phase) {
    const timeouts = {
      waiting: 60 * 60 * 1000, // 1 hour
      countdown: 30 * 1000, // 30 seconds
      playing: 5 * 60 * 1000, // 5 minutes
      explanation: 2 * 60 * 1000, // 2 minutes
      scoreboard: 2 * 60 * 1000, // 2 minutes
      ended: 10 * 60 * 1000, // 10 minutes
    };

    return timeouts[phase] || 30 * 60 * 1000; // Default 30 minutes
  }

  /**
   * Cleanup orphaned socket mappings
   */
  cleanupOrphanedSockets() {
    const orphanedSockets = [];

    for (const [userId, socketId] of userSocketMap.entries()) {
      // Check if user is in any active game
      let userInGame = false;

      for (const [roomCode, game] of games.entries()) {
        if (game.players && game.players.has(userId)) {
          userInGame = true;
          break;
        }
      }

      if (!userInGame) {
        orphanedSockets.push(userId);
      }
    }

    // Remove orphaned socket mappings
    for (const userId of orphanedSockets) {
      userSocketMap.delete(userId);
    }

    if (orphanedSockets.length > 0) {
      console.log(
        `🧹 Cleaned up ${orphanedSockets.length} orphaned socket mappings`
      );
    }
  }

  /**
   * Cleanup all games (used on shutdown)
   */
  cleanupAllGames() {
    console.log(`🧹 Cleaning up all ${games.size} games...`);

    for (const [roomCode, game] of games.entries()) {
      // Clear all timers
      if (game.timer) clearInterval(game.timer);
      if (game.explanationTimer) clearInterval(game.explanationTimer);
      if (game.scoreboardTimer) clearInterval(game.scoreboardTimer);
      if (game.countdown?.interval) clearInterval(game.countdown.interval);
    }

    games.clear();
    userSocketMap.clear();

    console.log("✅ All games cleaned up");
  }

  /**
   * Get cleanup statistics
   */
  getStats() {
    const stats = {
      totalGames: games.size,
      totalSocketMappings: userSocketMap.size,
      gamesByPhase: {},
      gamesWithTimers: 0,
      activeGames: 0,
    };

    for (const [roomCode, game] of games.entries()) {
      // Count by phase
      stats.gamesByPhase[game.phase] =
        (stats.gamesByPhase[game.phase] || 0) + 1;

      // Count games with active timers
      if (
        game.timer ||
        game.explanationTimer ||
        game.scoreboardTimer ||
        game.countdown?.interval
      ) {
        stats.gamesWithTimers++;
      }

      // Count active games (with players)
      if (game.players && game.players.size > 0) {
        stats.activeGames++;
      }
    }

    return stats;
  }

  /**
   * Force cleanup a specific game
   */
  forceCleanupGame(roomCode) {
    if (games.has(roomCode)) {
      deleteGameRoom(roomCode);
      console.log(`🗑️ Force cleaned up room ${roomCode}`);
      return true;
    }
    return false;
  }
}

// Export singleton instance
export const gameCleanupService = new GameCleanupService();
