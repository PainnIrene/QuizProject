import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaTimes, FaRobot, FaSearch } from "react-icons/fa";
import { toast } from "react-hot-toast";
import SpaceLoadingAnimation from "./SpaceLoadingAnimation";

const TopicSelector = ({
  isOpen,
  onClose,
  onTopicSelect,
  isHost,
  onGenerateQuiz,
  selectedTopic,
}) => {
  const [topics, setTopics] = useState([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  // Fetch topics when component mounts
  useEffect(() => {
    const fetchTopics = async () => {
      setIsLoadingTopics(true);
      try {
        const queryParams = new URLSearchParams();
        queryParams.append("limit", "6");
        if (searchTerm.trim()) {
          queryParams.append("search", searchTerm.trim());
        }

        const response = await fetch(
          `${
            process.env.REACT_APP_API_URL
          }/quizzes/available?${queryParams.toString()}`,
          {
            credentials: "include",
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch topics");
        }

        const data = await response.json();
        console.log("Available topics:", data);
        setTopics(data.quizzes || []);
      } catch (error) {
        console.error("Error fetching topics:", error);
        toast.error("Failed to load topics");
      } finally {
        setIsLoadingTopics(false);
      }
    };

    if (isOpen) {
      fetchTopics();
    }
  }, [isOpen, searchTerm]);

  // Handle topic selection
  const handleTopicSelect = async (topic) => {
    try {
      const topicId = typeof topic === "string" ? topic : topic._id;
      console.log("Selecting topic with ID:", topicId);

      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/quizzes/${topicId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      const quizData = await response.json();
      console.log("Fetched quiz data:", quizData);

      if (!quizData.quiz || !quizData.quiz.questions) {
        throw new Error("Quiz data or questions not found in response");
      }

      const selectedQuizData = {
        _id: quizData.quiz._id,
        title: quizData.quiz.title,
        description: quizData.quiz.description,
        questions: quizData.quiz.questions.map((q) => ({
          text: q.text || q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
        })),
        language: quizData.quiz.language,
        questionCount: quizData.quiz.questions.length,
      };

      console.log("Processed quiz data:", selectedQuizData);

      // Validate questions
      if (
        !selectedQuizData.questions ||
        selectedQuizData.questions.length === 0
      ) {
        throw new Error("No questions found in quiz data");
      }

      onTopicSelect(selectedQuizData);
      onClose();
      toast.success("Topic selected successfully!");
    } catch (error) {
      console.error("Error selecting topic:", error);
      toast.error(error.message);
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchTerm("");
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 "
      onClick={onClose}
    >
      <motion.div
        className="bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-4xl w-full mx-4 min-h-[80vh] max-h-[80vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        variants={itemVariants}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Select a Topic</h2>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors"
          >
            <FaTimes size={24} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50" />
            <input
              type="text"
              placeholder="Search topics by title..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white transition-colors"
              >
                <FaTimes size={16} />
              </button>
            )}
          </div>
          {searchTerm && (
            <div className="mt-2 text-sm text-white/70">
              Found {topics.length} topic
              {topics.length !== 1 ? "s" : ""}
            </div>
          )}
        </div>
        <div className="flex-grow overflow-y-auto min-h-0 hide-scrollbar">
          {isLoadingTopics ? (
            <div className="flex justify-center items-center py-12">
              <SpaceLoadingAnimation size={40} color="#fff" />
            </div>
          ) : topics.length === 0 ? (
            <div className="text-center py-12">
              {searchTerm ? (
                <>
                  <p className="text-white/70 mb-4">
                    No topics found matching "{searchTerm}"
                  </p>
                  <button
                    onClick={handleClearSearch}
                    className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all"
                  >
                    Clear Search
                  </button>
                </>
              ) : (
                <>
                  <p className="text-white/70 mb-4">No topics available</p>
                  {isHost && (
                    <button
                      onClick={() => {
                        onClose();
                        onGenerateQuiz();
                      }}
                      className="px-6 py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 transition-all transform hover:scale-105"
                    >
                      <FaRobot className="inline-block mr-2" />
                      Generate Custom Quiz
                    </button>
                  )}
                </>
              )}
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 px-2 py-2"
            >
              {topics.map((topic) => (
                <motion.button
                  key={topic._id}
                  onClick={() => handleTopicSelect(topic)}
                  className={`
                  p-6 rounded-xl text-left transition-all transform hover:scale-105
                  ${
                    selectedTopic?._id === topic._id
                      ? "bg-gradient-to-r from-[#3f4a6b] to-[#5a3f7f] ring-2 ring-[#7f5af0] shadow-lg shadow-[#7f5af0]/30"
                      : "bg-white/5 hover:bg-white/10"
                  }
                `}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <h3 className="text-lg md:text-xl font-bold text-white mb-2">
                    {topic.title}
                  </h3>
                  <p className="text-sm text-white/60 leading-relaxed mb-3">
                    {topic.description}
                  </p>
                  <div className="flex items-center justify-between text-white/50 text-sm">
                    <span>Questions: {topic.questions?.length || 0}</span>
                    <span className="px-2 py-1 bg-white/10 rounded-full text-xs">
                      {topic.language?.toUpperCase()}
                    </span>
                  </div>
                  <div className="mt-2 text-white/50 text-xs">
                    Played: {topic.playCount || 0} times
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </div>

        {/* Generate Quiz Button for Host */}
        {isHost > 0 && (
          <div className="mt-6 pt-6 border-t border-white/10">
            <button
              onClick={() => {
                onClose();
                onGenerateQuiz();
              }}
              className="w-full px-6 py-3 rounded-xl text-white font-semibold bg-gradient-to-r from-[#5a3f7f] to-[#7f5af0] hover:from-[#6e4f9e] hover:to-[#a78bfa] shadow-md shadow-[#7f5af0]/30 ring-2 ring-[#7f5af0]"
            >
              <FaRobot className="inline-block mr-2" />
              Generate Custom Quiz with AI
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default TopicSelector;
