// hooks/useGameRoomSocket.js
import { useEffect } from "react";
import { toast } from "react-hot-toast";

// Hàm in log kèm timestamp
const logWithTime = (label, data = "") => {
  const now = new Date();
  const timeStr =
    now.toLocaleTimeString("en-US", { hour12: false }) +
    "." +
    now.getMilliseconds();
  console.log(`[${timeStr}] ${label}`, data);
};

export const useGameRoomSocket = ({
  socket,
  user,
  gameCode,
  navigate,
  autoSelectQuizId,
  throttledReconnect,
  displayUsername,
  timePerQuestion,
  currentUserAvatar,
  setSelectedTopic,
  setIsConnected,
  setIsReconnecting,
  setIsHost,
  setPlayers,
  setTimePerQuestion,
  setExplanationTime,
  setScoreboardDisplayTime,
  setCurrentUserAvatar,
  setIsGameStarted,
}) => {
  useEffect(() => {
    if (!socket || !user) return;

    // Kết nối socket
    socket.on("connect", () => {
      logWithTime("✅ [SOCKET] Connected");
      setIsConnected(true);
      setIsReconnecting(false);

      if (gameCode && user) {
        logWithTime("🔄 [SOCKET] Rejoin after connect", {
          gameCode,
          userId: user.id,
        });
        throttledReconnect(gameCode, user.id, {
          id: user.id,
          username: user.username,
          displayName: displayUsername,
          avatar: currentUserAvatar,
          avatarUrl: user.avatarUrl,
        });
      }
    });

    socket.on("disconnect", () => {
      logWithTime("⚠️ [SOCKET] Disconnected");
      setIsConnected(false);
      setIsReconnecting(true);
      toast.error("Lost connection to server. Attempting to reconnect...");
    });

    socket.on("reconnect-error", ({ message }) => {
      logWithTime("❌ [SOCKET] Reconnect error", message);
      setIsReconnecting(false);
      toast.error(message);
      navigate("/");
    });

    socket.on("player-left", ({ playerId, reason }) => {
      logWithTime("👋 [SOCKET] Player left", { playerId, reason });
      toast.custom((t) => (
        <div className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow">
          A player has {reason}
        </div>
      ));
    });

    // Emit join
    logWithTime("📡 [EMIT] join-room", {
      roomCode: gameCode,
      playerId: user.id,
      displayName: displayUsername,
    });

    socket.emit("join-room", {
      roomCode: gameCode,
      playerId: user.id,
      playerInfo: {
        id: user.id,
        username: user.username,
        displayName: displayUsername,
        avatar: currentUserAvatar,
        avatarUrl: user.avatarUrl, // Thêm user.avatarUrl từ context
      },
      timePerQuestion,
    });

    socket.on("room-update", (data) => {
      logWithTime("📥 [SOCKET] room-update", data);
      console.log("🔍 [DEBUG] Players data:", data.players);
      setIsHost(data.hostId === user.id);
      setPlayers(data.players || []);
      if (data.timePerQuestion) setTimePerQuestion(data.timePerQuestion);
    });

    socket.on("room-settings-updated", (data) => {
      logWithTime("⚙️ [SOCKET] room-settings-updated", data);
      if (data.timePerQuestion !== undefined)
        setTimePerQuestion(data.timePerQuestion);
      if (data.explanationTime !== undefined)
        setExplanationTime(data.explanationTime);
      if (data.scoreboardDisplayTime !== undefined)
        setScoreboardDisplayTime(data.scoreboardDisplayTime);
    });

    socket.on("avatar-updated", ({ playerId, newAvatar }) => {
      logWithTime("🧑‍🎨 [SOCKET] avatar-updated", { playerId, newAvatar });
      console.log(
        "🔍 [DEBUG] Avatar updated for player:",
        playerId,
        "new avatar:",
        newAvatar
      );
      console.log("🔍 [DEBUG] Current user ID:", user.id);
      setPlayers((prev) =>
        prev.map((p) => (p.id === playerId ? { ...p, avatar: newAvatar } : p))
      );
      if (playerId === user.id) {
        setCurrentUserAvatar(newAvatar);
      }
    });

    socket.on("quiz-selected", (quizInfo) => {
      logWithTime("📘 [SOCKET] quiz-selected", quizInfo);
      setSelectedTopic({
        _id: quizInfo._id,
        title: quizInfo.title,
        description: quizInfo.description,
        questionCount: quizInfo.questionCount,
        questions: quizInfo.questions,
      });
      if (user.id !== quizInfo.hostId)
        toast.success("Host has selected a quiz!");
    });

    socket.on("game-started", () => {
      logWithTime("🚀 [SOCKET] game-started");
      setIsGameStarted(true);
    });

    socket.on("game-error", (error) => {
      logWithTime("🛑 [SOCKET] game-error", error);
      toast.error(error.message);
      if (error.message === "Game not found") navigate("/");
    });

    socket.on("host-left", () => {
      logWithTime("🏃 [SOCKET] host-left");
      toast.error("Host has left the game");
      navigate("/");
    });

    socket.on("kicked", () => {
      logWithTime("🦶 [SOCKET] kicked");
      toast.error("You have been kicked from the game");
      navigate("/");
    });

    socket.on("game-ended", () => {
      logWithTime("🏁 [SOCKET] game-ended");
      setIsGameStarted(false);
      setSelectedTopic(null);
    });

    // Tự rejoin nếu chuyển tab hoặc mất focus
    const handleVisibilityChange = () => {
      if (!document.hidden && gameCode && user) {
        logWithTime("👁️ [VISIBILITY] Rejoin after tab focus", {
          gameCode,
          playerId: user.id,
        });
        throttledReconnect(gameCode, user.id, {
          id: user.id,
          username: user.username,
          displayName: displayUsername,
          avatar: currentUserAvatar,
          avatarUrl: user.avatarUrl,
        });
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Cleanup
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      socket.off("connect");
      socket.off("disconnect");
      socket.off("reconnect-error");
      socket.off("player-left");
      socket.off("room-update");
      socket.off("room-settings-updated");
      socket.off("avatar-updated");
      socket.off("quiz-selected");
      socket.off("game-started");
      socket.off("game-error");
      socket.off("host-left");
      socket.off("kicked");
      socket.off("game-ended");
    };
  }, [
    socket,
    user,
    gameCode,
    navigate,
    autoSelectQuizId,
    throttledReconnect,
    displayUsername,
    timePerQuestion,
    currentUserAvatar,
  ]);
};
