// components/AvatarSection.jsx
import React from "react";
import { motion } from "framer-motion";
import clsx from "clsx";
import {
  FaEdit,
  FaCheck,
  FaTimes,
  FaSignOutAlt,
  FaSync,
  FaUserAstronaut,
} from "react-icons/fa";
import { GiRank3 } from "react-icons/gi";

const AvatarSection = ({
  isHost,
  currentUserAvatar,
  displayUsername,
  isEditingName,
  setDisplayUsername,
  setIsEditingName,
  handleAvatarChange,
  handleDisplayNameUpdate,
  handleLeaveRoom,
  userId,
}) => {
  return (
    <motion.div
      className="bg-white/10 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center space-y-6 relative"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Glow Layer */}
      <div className="absolute top-10 left-1/2 w-36 h-36 bg-white blur-2xl rounded-full transform -translate-x-1/2 animate-pulse" />

      {/* Role Label */}
      {isHost ? (
        <div className="flex items-center space-x-1 text-yellow-300 text-sm tracking-widest ">
          <GiRank3 className="text-yellow-300 text-3xl animate-pulse" />
          <span className="text-xl">Commander</span>
        </div>
      ) : (
        <div className="flex items-center space-x-1 text-white/60 text-sm tracking-widest">
          <FaUserAstronaut className="text-[#7f5af0] text-3xl animate-pulse" />
          <span className="text-xl text-[#7f5af0]">Astronaut</span>
        </div>
      )}

      {/* Avatar */}
      <div className="relative z-10">
        <div
          className={clsx(
            "w-28 h-28 rounded-[20%] bg-white/10 border-4 p-1 flex items-center justify-center shadow-md relative",
            isHost
              ? "border-yellow-400 shadow-yellow-300/30"
              : "border-[#7f5af0]/40 shadow-[#7f5af0]/30"
          )}
        >
          <motion.img
            src={currentUserAvatar}
            alt="Profile"
            className="w-full h-full object-cover rounded-[16%]"
            whileHover={{ scale: 1.03 }}
          />
          <motion.button
            onClick={() => handleAvatarChange(userId)}
            className="absolute -bottom-3 -right-3 bg-[#7f5af0] p-2 rounded-full text-white hover:bg-[#9a7fff] transition-colors shadow-lg"
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.3 }}
          >
            <FaSync size={14} />
          </motion.button>
        </div>
      </div>

      {/* Username */}
      <motion.div className="flex flex-col items-center space-y-1 z-10">
        {isEditingName ? (
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={displayUsername}
              onChange={(e) => setDisplayUsername(e.target.value)}
              className="bg-white/5 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter display name"
            />
            <button
              onClick={handleDisplayNameUpdate}
              className="text-green-400 hover:text-green-300"
            >
              <FaCheck size={18} />
            </button>
            <button
              onClick={() => setIsEditingName(false)}
              className="text-red-400 hover:text-red-300"
            >
              <FaTimes size={18} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-semibold text-white">
                {displayUsername}
              </span>
              <button
                onClick={() => setIsEditingName(true)}
                className="text-white/50 hover:text-white transition-colors"
                title="Edit display name"
              >
                <FaEdit size={16} />
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Leave Room */}
      <motion.button
        onClick={handleLeaveRoom}
        className="px-5 py-2 rounded-lg bg-[#401c2b]/60 text-red-300 hover:bg-[#601c2b]/80 transition-all transform hover:scale-105 z-10"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <FaSignOutAlt className="inline-block mr-2" />
        Leave Room
      </motion.button>
    </motion.div>
  );
};

export default AvatarSection;
