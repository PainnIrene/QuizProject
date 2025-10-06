// components/PlayerList.jsx
import React from "react";
import { motion } from "framer-motion";
import { FaTimes, FaUserAstronaut } from "react-icons/fa";
import { GiRank3 } from "react-icons/gi";
import { useAuth } from "../../context/AuthContext";
import defaultAvt from "../../assets/images/defaultAvt.png";

const PlayerList = ({ players, isHost, currentUserId, handleKickPlayer }) => {
  const { user } = useAuth();
  return (
    <motion.div
      className="bg-white/10 backdrop-blur-md rounded-2xl p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
        <FaUserAstronaut className="mr-3" />
        Players ({players.length})
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {players.map((player) => (
          <motion.div
            key={player.id}
            className="flex items-center justify-between bg-white/5 p-4 rounded-xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center space-x-3">
              <div className="relative">
                <motion.img
                  src={
                    player.id === currentUserId
                      ? player.avatar || user?.avatarUrl || defaultAvt // Ưu tiên game avatar, sau đó user.avatarUrl
                      : player.avatar || player.avatarUrl || defaultAvt // Ưu tiên game avatar, sau đó avatarUrl
                  }
                  alt={player.username}
                  className="w-12 h-12 rounded-full border-2 border-white/20"
                  whileHover={{ scale: 1.05 }}
                />
              </div>
              <div>
                <span className="text-white font-medium block">
                  {player.displayName || player.username}
                </span>
                {player.isHost ? (
                  <div className="flex items-center space-x-1 text-yellow-300 text-sm tracking-widest">
                    <GiRank3 className="text-yellow-300 text-xl animate-pulse" />
                    <span>Commander</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1 text-white/60 text-sm tracking-widest">
                    <FaUserAstronaut className="text-[#7f5af0] animate-pulse" />
                    <span className="text-[#7f5af0]">Astronaut</span>
                  </div>
                )}
              </div>
            </div>

            {/* Nút kick chỉ host thấy và không được tự kick chính mình */}
            {isHost && !player.isHost && player.id !== currentUserId && (
              <motion.button
                onClick={() => handleKickPlayer(player.id)}
                className="text-red-400 hover:text-red-300"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <FaTimes size={20} />
              </motion.button>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default PlayerList;
