// File: GamePlay.jsx
import { useState, useEffect } from "react";
import { FaPlay } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import CountdownScreen from "../components/GamePlay/CountdownScreen";
import QuestionScreen from "../components/GamePlay/QuestionScreen";
import Scoreboard from "../components/GamePlay/Scoreboard";

const GamePlay = ({
  socket,
  gameCode,
  isHost,
  selectedTopic,
  timePerQuestion,
  players,
  user,
  onBackToRoom,
}) => {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState("waiting");
  const [countdown, setCountdown] = useState(5);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [timeLeft, setTimeLeft] = useState(timePerQuestion);
  const [totalTime, setTotalTime] = useState(timePerQuestion);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [scores, setScores] = useState({});
  const [isGameEnded, setIsGameEnded] = useState(false);
  const [questionResult, setQuestionResult] = useState(null);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [timeBonus, setTimeBonus] = useState(0);

  const handleStartGame = () => {
    if (!selectedTopic?._id) {
      toast.error("Please select a topic first!");
      return;
    }
    if (!selectedTopic.questions || !Array.isArray(selectedTopic.questions)) {
      toast.error("Invalid quiz data - missing questions");
      return;
    }
    const formattedQuestions = selectedTopic.questions.map((q) => ({
      text: q.text || q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
    }));
    socket.emit("start-game", {
      roomCode: gameCode,
      questions: formattedQuestions,
      timePerQuestion: parseInt(timePerQuestion),
      players: players,
    });
  };

  const handleAnswerSelect = (answer) => {
    if (!currentQuestion || selectedAnswer !== null) return;
    setSelectedAnswer(answer);
    if (!user?.id) return;
    socket.emit("submit-answer", {
      roomCode: gameCode,
      playerId: user.id,
      answer,
    });
  };

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (socket && user?.id && gameCode) {
        socket.emit("leave-room", {
          roomCode: gameCode,
          playerId: user.id,
        });
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [socket, user, gameCode]);

  useEffect(() => {
    if (!socket || !user || !gameCode) return;

    socket.on("connect", () => {
      socket.emit("rejoin-room", { roomCode: gameCode, playerId: user.id });
    });

    socket.on("game-countdown", () => {
      setGameState("countdown");
      setCountdown(5);
    });

    socket.on("countdown-update", ({ count }) => {
      setCountdown((prev) => (count < prev ? count : prev));
    });

    socket.on("game-error", ({ message }) => {
      toast.error(message);
      setGameState("waiting");
    });

    socket.on("question", (data) => {
      setGameState("playing");
      setCurrentQuestion(data.question);
      setQuestionNumber(data.questionNumber);
      setTotalQuestions(data.totalQuestions);
      setTimeLeft(data.timeLeft || timePerQuestion);
      setSelectedAnswer(null);
      setQuestionResult(null);
      setShowResult(false);
      setTimeBonus(0);
    });

    socket.on("time-update", ({ phase, timeLeft, totalTime }) => {
      setGameState(phase); // cập nhật phase (e.g. 'playing', 'explanation', 'scoreboard')
      setTimeLeft(timeLeft); // cập nhật thời gian còn lại
      setTotalTime(totalTime); // dùng cho progress bar
    });

    socket.on("scoreboard", (data) => {
      // Set state to trigger the scoreboard view immediately
      setGameState("scoreboard");

      // Small delay to allow layout animation to work properly
      setTimeout(() => {
        setScores(data.scores);
      }, 200);

      if (data.isGameEnd) setIsGameEnded(true);
    });

    socket.on("game-end", ({ finalScores }) => {
      setGameState("ended");
      setScores(finalScores);
      setIsGameEnded(true);
    });

    socket.on("question-result", (result) => {
      setQuestionResult(result);
      setShowResult(true);
      const playerResult = result.scores.find((s) => s.playerId === user.id);
      if (playerResult) {
        setPointsEarned(playerResult.pointsEarned);
        // Calculate time bonus (base points are 1000, so bonus = total - 1000)
        setTimeBonus(Math.max(0, playerResult.pointsEarned - 1000));
      }
    });

    socket.on("phase-update", ({ phase }) => {
      setGameState(
        phase === "question"
          ? "playing"
          : phase === "result" || phase === "scoreboard"
          ? "scoreboard"
          : phase
      );
    });

    return () => {
      socket.off("game-countdown");
      socket.off("countdown-update");
      socket.off("game-error");
      socket.off("question");
      socket.off("time-update");
      socket.off("scoreboard");
      socket.off("game-end");
      socket.off("question-result");
      socket.off("phase-update");
    };
  }, [socket, timePerQuestion]);

  return (
    <div className="min-h-screen overflow-x-hidden">
      <AnimatePresence mode="wait">
        {gameState === "waiting" && (
          <motion.div
            key="waiting"
            className="flex flex-col items-center justify-center mt-8 space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {isHost ? (
              <button
                onClick={handleStartGame}
                className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-xl text-white font-bold text-xl flex items-center space-x-2"
              >
                <FaPlay />
                <span>Start Game</span>
              </button>
            ) : (
              <div className="text-center">
                <h3 className="text-2xl font-semibold text-white mb-2">
                  Waiting for host to start...
                </h3>
                <p className="text-gray-300">The game will begin shortly</p>
              </div>
            )}
          </motion.div>
        )}

        {gameState === "countdown" && <CountdownScreen countdown={countdown} />}

        {(gameState === "playing" || gameState === "explanation") && (
          <QuestionScreen
            question={currentQuestion}
            questionNumber={questionNumber}
            totalQuestions={totalQuestions}
            timeLeft={timeLeft}
            timePerQuestion={totalTime}
            selectedAnswer={selectedAnswer}
            handleAnswerSelect={handleAnswerSelect}
            showResult={showResult}
            result={questionResult}
            phase={gameState}
            timeBonus={timeBonus}
          />
        )}

        {((gameState === "scoreboard" && totalTime > 0) ||
          gameState === "ended") && (
          <Scoreboard
            scores={scores}
            players={players}
            isGameEnded={isGameEnded}
            navigate={navigate}
            onBackToRoom={() => {
              setGameState("waiting");
              setIsGameEnded(false);
              setSelectedAnswer(null);
              setQuestionResult(null);
              setShowResult(false);
              setCurrentQuestion(null);
              setTimeBonus(0);
              onBackToRoom();
            }}
            timeLeft={timeLeft}
            totalTime={totalTime}
            currentPlayerId={user.id}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default GamePlay;
