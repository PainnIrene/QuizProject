export const isHost = (game, socket) => {
  return socket?.userId && game?.hostId === socket.userId;
};
export const isPlayer = (game, socket) => game?.players?.has(socket.userId);
