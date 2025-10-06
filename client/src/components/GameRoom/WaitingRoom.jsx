// components/WaitingRoom.jsx
import React from "react";
import { motion } from "framer-motion";
import { FaPlay } from "react-icons/fa";

import AvatarSection from "./AvatarSection";
import RoomInfoPanel from "./RoomInfoPanel";
import TopicSettingsPanel from "./TopicSettingsPanel";
import PlayerList from "./PlayerList";

const WaitingRoom = ({
  isHost,
  gameCode,
  currentUserAvatar,
  displayUsername,
  isEditingName,
  setDisplayUsername,
  setIsEditingName,
  handleAvatarChange,
  handleDisplayNameUpdate,
  handleLeaveRoom,
  userId,
  selectedTopic,
  timePerQuestion,
  explanationTime,
  scoreboardDisplayTime,
  handleSettingChange,
  onShowTopicSelector,
  onShowGenerateModal,
  handleStartGame,
  players,
  handleKickPlayer,
}) => {
  return (
    <motion.div
      className="max-w-7xl mx-auto p-6"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.5,
            staggerChildren: 0.1,
          },
        },
      }}
    >
      {/* Header Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <AvatarSection
          isHost={isHost}
          currentUserAvatar={currentUserAvatar}
          displayUsername={displayUsername}
          isEditingName={isEditingName}
          setDisplayUsername={setDisplayUsername}
          setIsEditingName={setIsEditingName}
          handleAvatarChange={handleAvatarChange}
          handleDisplayNameUpdate={handleDisplayNameUpdate}
          handleLeaveRoom={handleLeaveRoom}
          userId={userId}
        />

        <RoomInfoPanel gameCode={gameCode} />

        <TopicSettingsPanel
          isHost={isHost}
          selectedTopic={selectedTopic}
          timePerQuestion={timePerQuestion}
          explanationTime={explanationTime}
          scoreboardDisplayTime={scoreboardDisplayTime}
          handleSettingChange={handleSettingChange}
          onShowTopicSelector={onShowTopicSelector}
          onShowGenerateModal={onShowGenerateModal}
        />
      </div>

      {/* Start Game Button */}
      {isHost && (
        <motion.div className="flex justify-center mb-8">
          <button
            onClick={handleStartGame}
            disabled={!selectedTopic}
            className={`
              w-full max-w-xl px-8 py-4 rounded-xl text-xl font-bold
              ${
                selectedTopic
                  ? "bg-gradient-to-r from-[#5a3f7f] to-[#7f5af0] hover:brightness-110 shadow-lg shadow-[#7f5af0]/30 ring-2 ring-[#7f5af0]"
                  : "bg-gray-500/50 cursor-not-allowed"
              } text-white transition-all transform hover:scale-105
            `}
          >
            <FaPlay className="inline-block mr-2" />
            Start Game
          </button>
        </motion.div>
      )}

      <PlayerList
        players={players}
        isHost={isHost}
        currentUserId={userId}
        handleKickPlayer={handleKickPlayer}
      />
    </motion.div>
  );
};

export default WaitingRoom;
