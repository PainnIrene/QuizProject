import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import axios from "axios";
import { motion } from "framer-motion";

// Component con
import WaitingRoom from "../components/GameRoom/WaitingRoom";
import GamePlay from "../components/GamePlay";
import QuizModals from "../components/GameRoom/QuizModals";

// Hook custom
import { useGameRoomSocket } from "../hooks/useGameRoomSocket";
// Avatar
import defaultAvt from "../assets/images/defaultAvt.png";
import avatar1 from "../assets/avt/image1.png";
import avatar2 from "../assets/avt/image2.png";
import avatar3 from "../assets/avt/image3.png";
import avatar4 from "../assets/avt/image4.png";
import avatar5 from "../assets/avt/image5.png";
import avatar6 from "../assets/avt/image6.png";
import avatar7 from "../assets/avt/image7.png";
import avatar8 from "../assets/avt/image8.png";
import avatar9 from "../assets/avt/image9.png";
import avatar10 from "../assets/avt/image10.png";

const GameRoom = () => {
  const { gameCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, throttledReconnect } = useSocket();
  const location = useLocation();
  const autoSelectQuizId = location.state?.autoSelectQuizId;
  // STATE
  const [isHost, setIsHost] = useState(false);
  const [players, setPlayers] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [displayUsername, setDisplayUsername] = useState(user?.username || "");
  const [isEditingName, setIsEditingName] = useState(false);
  const [showTopicSelector, setShowTopicSelector] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [timePerQuestion, setTimePerQuestion] = useState(30);
  const [explanationTime, setExplanationTime] = useState(5);
  const [scoreboardDisplayTime, setScoreboardDisplayTime] = useState(5);
  const [currentUserAvatar, setCurrentUserAvatar] = useState(
    user.avatarUrl || defaultAvt
  );
  const [isConnected, setIsConnected] = useState(true);
  const [isReconnecting, setIsReconnecting] = useState(false);

  const avatars = [
    avatar1,
    avatar2,
    avatar3,
    avatar4,
    avatar5,
    avatar6,
    avatar7,
    avatar8,
    avatar9,
    avatar10,
  ];

  // Update currentUserAvatar when user.avatarUrl changes
  useEffect(() => {
    setCurrentUserAvatar(user?.avatarUrl || defaultAvt);
  }, [user?.avatarUrl]);

  // Fetch quiz nếu được truyền vào qua location
  useEffect(() => {
    if (!autoSelectQuizId) return;
    const fetchQuiz = async () => {
      try {
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/quizzes/${autoSelectQuizId}`,
          {
            withCredentials: true,
          }
        );
        setSelectedTopic(res.data.quiz);
      } catch (err) {
        console.error(err);
      }
    };
    fetchQuiz();
  }, [autoSelectQuizId]);

  // Custom Hook: xử lý toàn bộ logic socket
  useGameRoomSocket({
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
  });

  // Đổi Avatar
  const handleAvatarChange = (playerId) => {
    const randomIndex = Math.floor(Math.random() * avatars.length);
    const newAvatarPath = avatars[randomIndex];
    if (!gameCode) return;

    socket.emit("update-avatar", {
      roomCode: gameCode,
      playerId,
      newAvatar: newAvatarPath,
    });
  };

  // Cập nhật tên hiển thị
  const handleDisplayNameUpdate = () => {
    socket.emit("update-display-name", {
      roomCode: gameCode,
      playerId: user.id,
      newDisplayName: displayUsername,
    });
    setIsEditingName(false);
  };

  // Host khởi động game
  const handleStartGame = () => {
    if (!selectedTopic || !Array.isArray(selectedTopic.questions)) return;

    const formattedQuestions = selectedTopic.questions.map((q) => ({
      text: q.text || q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
    }));

    socket.emit("start-game", {
      roomCode: gameCode,
      questions: formattedQuestions,
      timePerQuestion: parseInt(timePerQuestion),
      explanationTime: parseInt(explanationTime),
      scoreboardDisplayTime: parseInt(scoreboardDisplayTime),
      players,
    });
  };

  // Thay đổi cài đặt phòng
  const handleSettingChange = (key, rawValue) => {
    const parsedValue = parseInt(rawValue);
    if (key === "timePerQuestion") setTimePerQuestion(parsedValue);
    if (key === "explanationTime") setExplanationTime(parsedValue);
    if (key === "scoreboardDisplayTime") setScoreboardDisplayTime(parsedValue);

    socket.emit("update-room-settings", {
      roomCode: gameCode,
      settings: {
        timePerQuestion:
          key === "timePerQuestion" ? parsedValue : timePerQuestion,
        explanationTime:
          key === "explanationTime" ? parsedValue : explanationTime,
        scoreboardDisplayTime:
          key === "scoreboardDisplayTime" ? parsedValue : scoreboardDisplayTime,
      },
    });
  };

  // Host hoặc người chơi rời phòng
  const handleLeaveRoom = () => {
    console.log("[LeaveRoom] Triggered leave-room handler");
    const confirmLeave = window.confirm("Are you sure you want to leave?");
    if (!confirmLeave) {
      console.log("[LeaveRoom] Cancelled by user");
      return;
    }

    console.log("[LeaveRoom] Proceeding to leave");
    socket.emit("leave-room", { roomCode: gameCode, playerId: user.id });
    navigate("/");
  };
  // Host kick người chơi
  const handleKickPlayer = (playerId) => {
    if (!isHost) return;
    if (window.confirm("Are you sure you want to kick this player?")) {
      socket.emit("kick-player", {
        roomCode: gameCode,
        playerId,
      });
    }
  };

  // Trả về
  return (
    <div className="min-h-screen bg-gradient-to-br pt-20 px-4 pb-12">
      {!isGameStarted ? (
        <WaitingRoom
          isHost={isHost}
          gameCode={gameCode}
          currentUserAvatar={currentUserAvatar}
          displayUsername={displayUsername}
          isEditingName={isEditingName}
          setDisplayUsername={setDisplayUsername}
          setIsEditingName={setIsEditingName}
          handleAvatarChange={handleAvatarChange}
          handleDisplayNameUpdate={handleDisplayNameUpdate}
          handleLeaveRoom={handleLeaveRoom}
          userId={user?.id}
          selectedTopic={selectedTopic}
          timePerQuestion={timePerQuestion}
          explanationTime={explanationTime}
          scoreboardDisplayTime={scoreboardDisplayTime}
          handleSettingChange={handleSettingChange}
          onShowTopicSelector={() => setShowTopicSelector(true)}
          onShowGenerateModal={() => setShowGenerateModal(true)}
          handleStartGame={handleStartGame}
          players={players}
          handleKickPlayer={handleKickPlayer}
        />
      ) : (
        <GamePlay
          socket={socket}
          gameCode={gameCode}
          isHost={isHost}
          selectedTopic={selectedTopic}
          timePerQuestion={parseInt(timePerQuestion)}
          players={players}
          user={user}
          onBackToRoom={() => {
            setIsGameStarted(false);
            setSelectedTopic(null);
          }}
        />
      )}

      <QuizModals
        showTopicSelector={showTopicSelector}
        showGenerateModal={showGenerateModal}
        setShowTopicSelector={setShowTopicSelector}
        setShowGenerateModal={setShowGenerateModal}
        socket={socket}
        gameCode={gameCode}
        isHost={isHost}
        selectedTopic={selectedTopic}
        setSelectedTopic={setSelectedTopic}
      />
    </div>
  );
};

export default GameRoom;
