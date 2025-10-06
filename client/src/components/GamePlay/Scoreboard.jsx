// Updated Scoreboard.jsx with staged Final Scores animation using framer-motion and visual enhancements
import { motion, LayoutGroup, AnimatePresence } from "framer-motion";
import { FaHome, FaPlay, FaCrown } from "react-icons/fa";
import { FiArrowUp, FiArrowDown } from "react-icons/fi";
import defaultAvt from "../../assets/images/defaultAvt.png";
import classNames from "classnames";
import { useEffect, useState, useMemo, useRef } from "react";
import Confetti from "react-confetti";
import useDisableScroll from "../../hooks/useDisableScroll";

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"],
    v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const Scoreboard = ({
  scores,
  players,
  isGameEnded,
  navigate,
  onBackToRoom,
  timeLeft,
  totalTime,
  currentPlayerId,
}) => {
  const [showTop3, setShowTop3] = useState(false);
  const [showTop2, setShowTop2] = useState(false);
  const [showTop1, setShowTop1] = useState(false);
  const [showCongrats, setShowCongrats] = useState(false);
  const [showTopList, setShowTopList] = useState(false);
  const [previousScores, setPreviousScores] = useState({});
  const [scoreStatus, setScoreStatus] = useState({});
  //prevent scroll
  const scrollRef = useRef();
  useDisableScroll(scrollRef);

  //prevent scroll
  const sortedScores = useMemo(() => {
    return Object.entries(scores).sort(([, a], [, b]) => b - a); // Sắp giảm dần theo điểm
  }, [scores]);
  useEffect(() => {
    const newStatus = {};

    for (const playerId in scores) {
      const prev = previousScores[playerId] ?? 0;
      const curr = scores[playerId];

      if (curr > prev) {
        newStatus[playerId] = "increased";
      } else {
        newStatus[playerId] = "same";
      }
    }

    setScoreStatus(newStatus);
    setPreviousScores(scores); // Lưu lại điểm hiện tại để so sánh vòng sau
  }, [scores]);

  const sortedScoresLive = useMemo(() => {
    return Object.entries(scores).sort(([, a], [, b]) => b - a);
  }, [scores]);

  const topPlayerCount = sortedScores.length;

  const playerRank = useMemo(() => {
    return sortedScores.findIndex(([id]) => id === currentPlayerId);
  }, [sortedScores, currentPlayerId]);
  useEffect(() => {
    if (!isGameEnded) return;

    let timers = [];

    if (topPlayerCount >= 3) {
      timers = [
        setTimeout(() => setShowTop3(true), 1000),
        setTimeout(() => setShowTop2(true), 4000),
        setTimeout(() => setShowTop1(true), 8000),
        setTimeout(() => setShowCongrats(true), 10000),
        setTimeout(() => setShowTopList(true), 12000),
      ];
    } else {
      timers = [
        setTimeout(() => setShowTop1(true), 1000),
        setTimeout(() => setShowCongrats(true), 3000),
        setTimeout(() => setShowTopList(true), 5000),
      ];
    }

    return () => timers.forEach(clearTimeout);
  }, [isGameEnded, topPlayerCount]);

  const getPlayerInfo = (playerId) => {
    const player = players.find((p) => p.id === playerId);
    return {
      avatar: player?.avatarUrl || defaultAvt,
      displayName: player?.displayName || player?.username || playerId,
    };
  };
  //   <ProgressBar
  //   current={timeLeft}
  //   total={totalTime}
  //   phase="scoreboard"
  // />
  return (
    <motion.div
      className="max-w-5xl mx-auto px-4 py-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      {showTop1 && (
        <Confetti width={window.innerWidth} height={window.innerHeight} />
      )}{" "}
      {/* Confetti when top 1 appears */}
      <motion.h2
        className="text-4xl font-bold text-white text-center mb-12 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {isGameEnded ? "🏆 Final Scores 🏆" : "Leaderboard"}
      </motion.h2>
      {!isGameEnded && (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-2xl mt-10">
          <LayoutGroup>
            <motion.div
              layout
              className="space-y-4 overflow-y-auto scrollbar-hide"
              ref={scrollRef}
              style={{
                maxHeight: `${(70 + 16) * 10 - 16}px`, // 70px card height + 16px spacing (space-y-4), -16 để trừ spacing cuối
              }}
            >
              <AnimatePresence>
                {sortedScoresLive.map(([playerId, score], index) => {
                  const playerInfo = getPlayerInfo(playerId);
                  const isCurrentUser = playerId === currentPlayerId;

                  const status = scoreStatus[playerId];

                  return (
                    <motion.div
                      layoutId={`live-player-${playerId}`}
                      key={playerId}
                      className={classNames(
                        "flex items-center justify-between p-4 rounded-xl border transition-colors duration-500",
                        "bg-gradient-to-r h-[70px]",
                        // 🔵 Màu theo trạng thái điểm
                        status === "increased"
                          ? "from-purple-600/10 bg-purple-600/20"
                          : "from-red-500/10 bg-red-500/20",
                        // 🟣 Viền đặc biệt cho người chơi hiện tại
                        isCurrentUser
                          ? "border-4 border-white"
                          : "border-white/10"
                      )}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{
                        layout: {
                          duration: 1.2,
                          ease: "easeInOut",
                          type: "tween",
                        },
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    >
                      <div className="flex items-center space-x-4">
                        <span className="w-10 text-white text-xl font-bold">
                          {ordinal(index + 1)}
                        </span>
                        <img
                          src={playerInfo.avatar}
                          alt={playerInfo.displayName}
                          className="w-8 h-8 rounded-full"
                        />
                        <span className="font-bold text-white">
                          {playerInfo.displayName}
                        </span>
                        {isCurrentUser && (
                          <span className="text-white font-bold">(You)</span>
                        )}
                      </div>
                      <div className="text-yellow-300 font-extrabold text-lg flex items-center gap-1">
                        {score} pts
                        {status === "increased" ? (
                          <FiArrowUp className="text-purple-300 drop-shadow-sm animate-bounce text-2xl" />
                        ) : (
                          <FiArrowDown className="text-red-300 drop-shadow-sm animate-pulse text-2xl" />
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </LayoutGroup>
        </div>
      )}
      {isGameEnded && (
        <div className="flex justify-center items-end mb-16 gap-4 sm:gap-10">
          {showTop2 && sortedScores[1] && topPlayerCount >= 3 && (
            <motion.div
              className="text-center relative w-36 sm:w-40 translate-y-4"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-white font-bold text-lg">
                2nd
              </div>
              <div className="w-full aspect-square bg-silver rounded-xl overflow-hidden shadow-md">
                <img
                  src={getPlayerInfo(sortedScores[1][0]).avatar}
                  className="w-full h-full object-cover"
                  alt="2nd"
                />
              </div>
              <p className="text-white mt-2 font-bold text-xl">
                {getPlayerInfo(sortedScores[1][0]).displayName}
              </p>
              <p className="text-gray-300 font-semibold text-xl">
                {sortedScores[1][1]} pts
              </p>
            </motion.div>
          )}

          {showTop1 && sortedScores[0] && (
            <motion.div
              className="text-center relative w-40 sm:w-44 z-10 -translate-y-6 pt-10"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, type: "spring" }}
            >
              <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 text-6xl text-yellow-400">
                <FaCrown />
              </div>
              <div className="w-full aspect-square bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-2xl shadow-xl animate-pulse">
                <img
                  src={getPlayerInfo(sortedScores[0][0]).avatar}
                  className="w-full h-full object-cover rounded-xl ring-2 ring-yellow-300"
                  alt="1st"
                />
              </div>
              <p className="text-white mt-3 font-bold text-2xl">
                {getPlayerInfo(sortedScores[0][0]).displayName}
              </p>
              <p className="text-yellow-300 font-bold text-2xl">
                {sortedScores[0][1]} pts
              </p>
            </motion.div>
          )}

          {showTop3 && sortedScores[2] && topPlayerCount >= 3 && (
            <motion.div
              className="text-center relative w-36 sm:w-40 translate-y-2"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-white font-bold text-lg">
                3rd
              </div>
              <div className="w-full aspect-square bg-bronze rounded-xl overflow-hidden shadow-md">
                <img
                  src={getPlayerInfo(sortedScores[2][0]).avatar}
                  className="w-full h-full object-cover"
                  alt="3rd"
                />
              </div>
              <p className="text-white mt-2 font-bold text-sm">
                {getPlayerInfo(sortedScores[2][0]).displayName}
              </p>
              <p className="text-amber-300 font-semibold text-sm">
                {sortedScores[2][1]} pts
              </p>
            </motion.div>
          )}
        </div>
      )}
      {showCongrats && isGameEnded && (
        <div className="text-center mt-6 text-white text-lg">
          🎉 Congratulations! You are ranked{" "}
          <span className="font-bold text-[#ffd700] text-2xl">
            {ordinal(playerRank + 1)}
          </span>
        </div>
      )}
      {showTopList && (
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-2xl mt-10">
          <LayoutGroup>
            <div className="space-y-4">
              {sortedScores.map(([playerId, score], index) => {
                const playerInfo = getPlayerInfo(playerId);
                const isCurrentUser = playerId === currentPlayerId;
                return (
                  <motion.div
                    layoutId={`final-player-${playerId}`}
                    key={playerId}
                    className={classNames(
                      "flex items-center justify-between p-4 rounded-xl transition-all border",
                      "bg-gradient-to-r",
                      index === 0
                        ? "from-gold/20 border-gold/30"
                        : index === 1
                        ? "from-silver/20 border-silver/30"
                        : index === 2
                        ? "from-bronze/20 border-bronze/30"
                        : "from-white/5 border-white/10",
                      isCurrentUser
                        ? "ring-2 ring-[#7f5af0] border-[#7f5af0]/50"
                        : "border-white/10"
                    )}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{
                      delay: 1 + index * 0.05,
                      layout: { type: "spring", stiffness: 400, damping: 25 },
                    }}
                  >
                    <div className="flex items-center space-x-4">
                      <motion.span
                        layout
                        className="w-10 text-white text-xl font-bold"
                      >
                        {ordinal(index + 1)}
                      </motion.span>
                      <motion.img
                        layout
                        src={playerInfo.avatar}
                        alt={playerInfo.displayName}
                        className="w-8 h-8 rounded-full"
                      />
                      <motion.span layout className="font-bold text-white">
                        {playerInfo.displayName}
                      </motion.span>
                    </div>
                    <motion.div
                      layout
                      className="text-yellow-300 font-extrabold text-lg"
                    >
                      {score} pts
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </LayoutGroup>
        </div>
      )}
      {isGameEnded && showTopList && (
        <motion.div
          className="mt-12 flex justify-center space-x-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
        >
          <button
            onClick={() => navigate("/")}
            className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl text-white font-bold text-xl flex items-center space-x-3 shadow-lg hover:scale-105 transition-all duration-300"
          >
            <FaHome className="text-2xl" />
            <span>Back to Home</span>
          </button>
          <button
            onClick={onBackToRoom}
            className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 rounded-xl text-white font-bold text-xl flex items-center space-x-3 shadow-lg hover:scale-105 transition-all duration-300"
          >
            <FaPlay className="text-2xl" />
            <span>Back to Room</span>
          </button>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Scoreboard;
