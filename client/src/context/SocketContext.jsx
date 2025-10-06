// src/context/SocketContext.jsx
import { createContext, useContext, useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();
  const lastReconnectTimeRef = useRef(0);
  const throttledReconnect = (roomCode, playerId, playerInfo = null) => {
    const now = Date.now();
    const RECONNECT_COOLDOWN_MS = 5000;
    if (now - lastReconnectTimeRef.current >= RECONNECT_COOLDOWN_MS) {
      lastReconnectTimeRef.current = now;
      socket?.emit("reconnect-attempt", {
        roomCode,
        playerId,
        playerInfo, // Thêm playerInfo để có thể gửi avatar data
      });
      console.log("[SocketContext] Throttled reconnect emitted");
    } else {
      console.log("[SocketContext] Skipped reconnect - cooldown active");
    }
  };
  useEffect(() => {
    if (user) {
      // Tạo socket connection
      const newSocket = io(process.env.REACT_APP_WS_URL, {
        withCredentials: true,
      });

      // Debug logs
      console.log("Initializing socket connection...");

      newSocket.on("connect", () => {
        console.log("Socket connected successfully");
        // Emit user-connected ngay sau khi socket kết nối
        newSocket.emit("user-connected", { userId: user.id });
      });

      newSocket.on("connect_error", (error) => {
        console.error("Socket connection error:", error.message);
      });

      setSocket(newSocket);

      // Cleanup function
      return () => {
        console.log("Cleaning up socket connection...");
        newSocket.close();
      };
    }
  }, [user]);

  const value = {
    socket,
    throttledReconnect,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};
