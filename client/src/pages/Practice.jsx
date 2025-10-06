import { useState, useEffect } from "react";
import {
  FaSearch,
  FaRocket,
  FaClock,
  FaRobot,
  FaGamepad,
  FaAngleLeft,
  FaAngleRight,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import GenerateQuizModal from "../components/GenerateQuizModal";
import { useNavigate } from "react-router-dom";
import SpaceLoadingAnimation from "../components/SpaceLoadingAnimation";

const Practice = () => {
  const [quizSets, setQuizSets] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);

  const navigate = useNavigate();

  const fetchQuizSets = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page,
        limit,
        search: searchTerm,
      });

      const response = await fetch(
        `${
          process.env.REACT_APP_API_URL
        }/quizzes/available?${params.toString()}`,
        {
          credentials: "include",
        }
      );
      const data = await response.json();
      if (Array.isArray(data.quizzes)) {
        setQuizSets(data.quizzes);
        setTotalPages(data.totalPages || 1);
      } else {
        setQuizSets([]);
        toast.error("No quizzes returned from the server.");
      }
    } catch (error) {
      setQuizSets([]);
      toast.error("Failed to load quiz sets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizSets();
  }, [page, limit, searchTerm]);

  const handleStartQuiz = (quizId) => {
    navigate(`/practice/play/${quizId}`);
  };

  const handleGenerateClick = () => {
    setIsGenerateModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="w-full max-w-7xl mx-auto pt-[90px] px-4 flex flex-col flex-grow">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-2 space-x-3">
            <FaGamepad className="text-4xl text-purple-400 animate-pulse" />
            <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-teal-400">
              Practice Mode
            </h1>
          </div>
          <p className="text-white/70 text-lg">
            Sharpen your mind with curated quizzes
          </p>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="relative group">
            <input
              type="text"
              placeholder="Search quiz sets..."
              value={searchTerm}
              onChange={(e) => {
                setPage(1);
                setSearchTerm(e.target.value);
              }}
              className="w-full px-6 py-4 rounded-xl bg-white/5 backdrop-blur-xl
              text-white placeholder-white/50 outline-none focus:ring-2
              focus:ring-purple-500 border border-white/10"
            />
            <FaSearch className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/50" />
          </div>
          <button
            onClick={handleGenerateClick}
            className="px-6 py-4 rounded-xl bg-gradient-to-r from-[#4a3b8a] to-[#a78bfa]
              hover:brightness-110 text-white font-semibold shadow-lg
              shadow-[#7f5af0]/30 ring-2 ring-[#7f5af0]
              transition-all transform hover:scale-105 flex items-center justify-center space-x-3"
          >
            <FaRobot className="text-xl animate-pulse" />
            <span>AI Generate Custom Quiz</span>
          </button>
        </div>

        {/* Items per page */}
        <div className="flex justify-end items-center gap-2 mb-4 text-white">
          <label htmlFor="limit" className="text-sm">
            Items per page:
          </label>
          <select
            id="limit"
            value={limit}
            onChange={(e) => {
              setPage(1);
              setLimit(Number(e.target.value));
            }}
            className="bg-[#2e2e3a] text-white px-2 py-1 rounded-lg border border-white/20"
          >
            {[6, 9, 12, 15].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
        </div>

        {/* Quiz Display Area */}
        <div className="flex-grow w-full flex flex-col">
          {loading ? (
            <div className="flex-grow flex items-center justify-center min-h-[300px]">
              <SpaceLoadingAnimation
                w={400}
                h={400}
                text="Loading Available Quizzes From Earth..."
              />
            </div>
          ) : quizSets.length === 0 ? (
            <div className="flex-grow flex items-center justify-center">
              <div className="text-center text-white/70">
                <div className="text-5xl mb-4 animate-bounce">📭</div>
                <p>No quiz sets found matching your search.</p>
              </div>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-[100px]"
            >
              {quizSets.map((quiz) => (
                <div
                  key={quiz._id}
                  className="bg-white/5 backdrop-blur-xl rounded-xl p-6 flex flex-col justify-between
                    min-h-[260px] max-h-[380px] h-full overflow-hidden
                    hover:scale-105 transition-all duration-300 shadow-lg shadow-white/20"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold text-white line-clamp-2 min-h-[2.5em]">
                        {quiz.title}
                      </h3>
                      <span className="bg-purple-500 px-3 py-1 rounded-full text-sm text-white whitespace-nowrap">
                        {quiz.questions?.length || quiz.numberOfQuestions || 0}{" "}
                        questions
                      </span>
                    </div>
                    <p className="text-white/70 mb-6 line-clamp-3 min-h-[3.5em]">
                      {quiz.description || "No description available"}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-white/60">
                      <FaClock />
                      <span>15s per question</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => navigate(`/practice/view/${quiz._id}`)}
                        className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/20 text-white"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleStartQuiz(quiz._id)}
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#4a3b8a] to-[#a78bfa]
                          hover:brightness-110 text-white font-semibold shadow-lg shadow-[#7f5af0]/30
                          transition-all transform hover:scale-105 flex items-center space-x-3"
                      >
                        <FaRocket className="text-xl animate-pulse" />
                        <span>Explore</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Pagination */}
        {!loading && quizSets.length > 0 && (
          <div className="mt-auto mb-10 flex justify-center items-center space-x-4">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="text-white px-4 py-2 bg-white/10 rounded-lg disabled:opacity-30 hover:bg-white/20 transition-all"
            >
              <FaAngleLeft />
            </button>
            <span className="text-white text-lg">
              Page {page} / {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="text-white px-4 py-2 bg-white/10 rounded-lg disabled:opacity-30 hover:bg-white/20 transition-all"
            >
              <FaAngleRight />
            </button>
          </div>
        )}

        {/* Modal */}
        <GenerateQuizModal
          isOpen={isGenerateModalOpen}
          onClose={() => setIsGenerateModalOpen(false)}
          onSuccess={() => {
            setIsGenerateModalOpen(false);
            fetchQuizSets();
          }}
        />
      </div>
    </div>
  );
};

export default Practice;
