// src/socket/services/game.service.js

import { generateGameCode } from "../../utils/generateGameCode.js";
import { games } from "../store/socketStore.js";

export const createGameRoom = (hostId, hostInfo) => {
  const roomCode = generateGameCode();

  const game = {
    hostId,
    hostInfo: { ...hostInfo, isHost: true },
    players: new Map([[hostId, { ...hostInfo, isHost: true }]]),
    isStarted: false,
    quizId: null,
    questions: [],
    currentQuestionIndex: -1,
    scores: new Map(),
    answers: {},
    timeLeft: 30,
    timePerQuestion: 30,
    timer: null,
    countdown: {
      isRunning: false,
      count: null,
      interval: null,
    },
    phase: "waiting",
  };

  games.set(roomCode, game);
  return { roomCode, game };
};

export const getGameByRoomCode = (roomCode) => {
  return games.get(roomCode);
};

export const deleteGameRoom = (roomCode) => {
  if (games.has(roomCode)) {
    const game = games.get(roomCode);
    // Clear all timers
    if (game.timer) clearInterval(game.timer);
    if (game.explanationTimer) clearInterval(game.explanationTimer);
    if (game.scoreboardTimer) clearInterval(game.scoreboardTimer);
    if (game.countdown?.interval) clearInterval(game.countdown.interval);
    games.delete(roomCode);
    console.log(`[Cleanup] Room ${roomCode} deleted from memory.`);
  }
};

export const setGamePhase = (roomCode, phase) => {
  const game = games.get(roomCode);
  if (game) {
    game.phase = phase;
  }
};

export const getAllGames = () => {
  return Array.from(games.entries()).map(([roomCode, game]) => ({
    roomCode,
    hostId: game.hostId,
    playersCount: game.players?.size || 0,
    isStarted: game.isStarted,
    phase: game.phase,
  }));
};
export const getActivePlayerCount = (game) => {
  return [...game.players.values()].filter((p) => !p.isDisconnected).length;
};
