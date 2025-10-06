// components/TopicSettingsPanel.jsx
import React from "react";
import { motion } from "framer-motion";
import { FaClock, FaRobot } from "react-icons/fa";

const TopicSettingsPanel = ({
  isHost,
  selectedTopic,
  timePerQuestion,
  explanationTime,
  scoreboardDisplayTime,
  handleSettingChange,
  onShowTopicSelector,
  onShowGenerateModal,
}) => {
  return (
    <motion.div
      className="bg-white/10 backdrop-blur-md rounded-2xl p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex flex-col space-y-4 h-full">
        {isHost ? (
          <>
            <div className="flex justify-between items-center">
              <button
                onClick={onShowTopicSelector}
                className="px-6 py-3 rounded-xl text-white font-semibold bg-white/10 hover:bg-white/20 transition-all transform hover:scale-105 flex-1 mr-2"
              >
                {selectedTopic ? "Change Topic" : "Select Topic"}
              </button>

              <button
                onClick={onShowGenerateModal}
                className="px-4 py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-[#4a3b8a] to-[#a78bfa] hover:brightness-110 shadow-md shadow-[#7f5af0]/30 ring-2 ring-[#7f5af0] transition-all transform hover:scale-105 flex items-center"
              >
                <FaRobot className="mr-2" />
                AI Quiz
              </button>
            </div>

            {selectedTopic && (
              <div className="bg-white/5 p-4 rounded-xl">
                <h3 className="text-lg font-semibold text-[#c7bfff] tracking-wide mb-2">
                  {selectedTopic.title}
                </h3>
                <p className="text-white/70 text-sm mb-4">
                  Questions: {selectedTopic.questionCount}
                </p>

                <div>
                  <label className="block text-white mb-2 font-medium">
                    <div className="flex items-center space-x-2">
                      <FaClock className="text-[#7f5af0]" />
                      <span>Time per Question: {timePerQuestion} seconds</span>
                    </div>
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="60"
                    step="5"
                    value={timePerQuestion}
                    onChange={(e) =>
                      handleSettingChange("timePerQuestion", e.target.value)
                    }
                    className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#7f5af0] hover:accent-[#9a7fff] transition-all"
                  />
                </div>

                <div className="mt-4">
                  <label className="block text-white mb-2 font-medium">
                    💡 Explanation Time: {explanationTime}s
                  </label>
                  <input
                    type="range"
                    min="3"
                    max="15"
                    step="1"
                    value={explanationTime}
                    onChange={(e) =>
                      handleSettingChange("explanationTime", e.target.value)
                    }
                    className="w-full accent-purple-400"
                  />
                </div>

                <div className="mt-4">
                  <label className="block text-white mb-2 font-medium">
                    📊 Show Scoreboard Delay: {scoreboardDisplayTime}s
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={scoreboardDisplayTime}
                    onChange={(e) =>
                      handleSettingChange(
                        "scoreboardDisplayTime",
                        e.target.value
                      )
                    }
                    className="w-full accent-blue-400"
                  />
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full py-8">
            <h3 className="text-xl font-bold text-white mb-4">
              Selected Topic
            </h3>
            {selectedTopic ? (
              <div className="text-center">
                <h4 className="text-2xl font-bold text-[#7f5af0] mb-2">
                  {selectedTopic.title}
                </h4>
                <p className="text-white/70">
                  Questions: {selectedTopic.questionCount}
                </p>
                <p className="text-white/70">
                  Time per question: {timePerQuestion}s
                </p>
                <p className="text-white/70">
                  💡 Explanation time: {explanationTime}s
                </p>
                <p className="text-white/70">
                  📊 Show scoreboard delay: {scoreboardDisplayTime}s
                </p>
              </div>
            ) : (
              <div className="text-center">
                <div className="animate-bounce text-4xl mb-4">⏳</div>
                <p className="text-lg text-white/70">
                  Waiting for host to select a topic...
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default TopicSettingsPanel;
