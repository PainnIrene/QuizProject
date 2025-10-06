import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import {
  FaUserFriends,
  FaGamepad,
  FaArrowRight,
  FaArrowDown,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import QuizSetSections from "../components/Home/QuizSetSections";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [gameCode, setGameCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [socketReady, setSocketReady] = useState(false);

  // Socket connection status
  useEffect(() => {
    if (socket) {
      const handleConnect = () => setSocketReady(true);
      const handleDisconnect = () => setSocketReady(false);
      socket.on("connect", handleConnect);
      socket.on("disconnect", handleDisconnect);
      setSocketReady(socket.connected);
      return () => {
        socket.off("connect", handleConnect);
        socket.off("disconnect", handleDisconnect);
      };
    }
  }, [socket]);

  const handlePlayWithFriends = () => {
    if (!user) {
      toast.error("Please login to host a game");
      navigate("/login");
      return;
    }
    if (!socket) {
      toast.error("Connection error. Please try again.");
      return;
    }

    socket.emit("create-room", {
      hostId: user.id,
      hostInfo: {
        id: user.id,
        username: user.username,
        avatar: user.avatarUrl,
      },
    });

    socket.once("room-created", (response) => {
      if (response.roomCode) navigate(`/game/${response.roomCode}`);
      else toast.error("Failed to create room");
    });
  };

  const handleJoinGame = (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to join a game");
      navigate("/login");
      return;
    }
    if (!socket) {
      toast.error("Connection error. Please try again.");
      return;
    }
    if (gameCode.length !== 6) {
      toast.error("Game code must be 6 characters");
      return;
    }

    setIsJoining(true);
    socket.emit("join-room", {
      roomCode: gameCode,
      playerId: user.id,
      playerInfo: {
        id: user.id,
        username: user.username,
        avatar: user.avatar,
      },
    });

    socket.once("game-error", (error) => {
      setIsJoining(false);
      toast.error(error.message || "Failed to join room");
      if (error.message === "Game not found") {
        toast.error("Game not found");
        navigate("/");
      }
    });

    socket.once("room-update", () => {
      setIsJoining(false);
      navigate(`/game/${gameCode}`);
    });
  };

  const handleCodeChange = (e) => {
    const value = e.target.value.toUpperCase();
    if (value.length <= 6 && /^[A-Z0-9]*$/.test(value)) {
      setGameCode(value);
    }
  };

  const handleSoloMode = () => {
    if (!user) {
      toast.error("Please login to play solo");
      navigate("/login");
      return;
    }
    navigate("/practice");
  };

  // Cleanup socket listeners
  useEffect(() => {
    return () => {
      if (socket) {
        socket.off("room-created");
        socket.off("error");
        socket.off("room-update");
      }
    };
  }, [socket]);

  return (
    <div className="">
      {/* Section 1: Welcome + Join/Host/Solo */}
      {/* Section 1: Welcome + Join/Host/Solo */}
      <section className="min-h-screen flex flex-col justify-center relative z-10 py-8 md:py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-4xl md:text-4xl lg:text-4xl font-bold uppercase tracking-widest text-center bg-[linear-gradient(90deg,#201e30,#fff,#201e30)] bg-no-repeat bg-[length:80%] bg-clip-text text-transparent animate-shine mb-8 md:mb-12">
            Welcome to the Galaxy Quiz
          </h1>
          <div className="max-w-md mx-auto mb-12 md:mb-16">
            <form
              onSubmit={handleJoinGame}
              className="bg-white/10 backdrop-blur-md p-4 md:p-6 rounded-2xl"
            >
              <h2 className="text-xl md:text-2xl font-bold text-white mb-4 text-center">
                Join a Game
              </h2>
              <div className="flex space-x-2 md:space-x-4">
                <input
                  type="text"
                  value={gameCode}
                  onChange={handleCodeChange}
                  placeholder="Enter 6-digit code"
                  className="flex-1 bg-white/10 text-white placeholder-white/50 px-3 py-2 md:px-4 md:py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 uppercase tracking-widest text-center text-xl md:text-2xl font-mono"
                  maxLength={6}
                />
                <button
                  type="submit"
                  disabled={isJoining || gameCode.length !== 6 || !socketReady}
                  className={`px-4 md:px-6 rounded-xl flex items-center justify-center ${
                    isJoining || gameCode.length !== 6 || !socketReady
                      ? "bg-gray-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
                  } text-white transition-all transform hover:scale-105`}
                >
                  {isJoining ? (
                    <div className="animate-spin rounded-full h-5 w-5 md:h-6 md:w-6 border-b-2 border-white" />
                  ) : (
                    <FaArrowRight size={20} className="md:size-6" />
                  )}
                </button>
              </div>
            </form>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <button
              onClick={handleSoloMode}
              className="flex flex-col items-center justify-center p-6 md:p-8 bg-white/10 backdrop-blur-md rounded-2xl hover:bg-white/20 transition-all transform hover:scale-105"
            >
              <FaGamepad className="text-5xl md:text-6xl text-white mb-3 md:mb-4" />
              <h2 className="text-xl md:text-2xl font-bold text-white mb-1 md:mb-2">
                Solo Mode
              </h2>
              <p className="text-white/80 text-center text-sm md:text-base">
                Challenge yourself with various quiz topics
              </p>
            </button>
            <button
              onClick={handlePlayWithFriends}
              className="flex flex-col items-center justify-center p-6 md:p-8 bg-white/10 backdrop-blur-md rounded-2xl hover:bg-white/20 transition-all transform hover:scale-105"
            >
              <FaUserFriends className="text-5xl md:text-6xl text-white mb-3 md:mb-4" />
              <h2 className="text-xl md:text-2xl font-bold text-white mb-1 md:mb-2">
                Host a Game
              </h2>
              <p className="text-white/80 text-center text-sm md:text-base">
                Create a new room and invite your friends
              </p>
            </button>
          </div>
          <button
            onClick={() => {
              const element = document.getElementById("section-2");
              if (element) {
                const yOffset = 0;
                const y =
                  element.getBoundingClientRect().top +
                  window.pageYOffset +
                  yOffset;
                window.scrollTo({ top: y, behavior: "smooth" });
              }
            }}
            className="absolute bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce text-white text-3xl md:text-4xl"
          >
            <FaArrowDown className="animate-bounce" />
          </button>
        </div>
      </section>

      {/* Section 2: QuizSet Section */}
      <section id="section-2" className="h-screen">
        <QuizSetSections />
      </section>
    </div>
  );
};

export default Home;
