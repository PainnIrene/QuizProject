import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaGamepad,
  FaArrowLeft,
  FaCheck,
  FaTrash,
  FaGlobe,
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

import SpaceLoadingAnimation from "../components/SpaceLoadingAnimation";
const ViewQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          process.env.REACT_APP_API_URL + `/quizzes/${quizId}`,
          {
            credentials: "include",
          }
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load quiz");
        }

        console.log("Fetched quiz data:", data); // Debug log
        setQuiz(data.quiz);
      } catch (error) {
        console.error("Error fetching quiz:", error);
        setError(error.message);
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  // Handler for delete
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this quiz?")) return;
    setActionLoading(true);
    try {
      const res = await fetch(
        process.env.REACT_APP_API_URL + `/quizzes/${quizId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete quiz");
      toast.success("Quiz deleted successfully");
      navigate("/practice");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handler for publish
  const handlePublish = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(
        process.env.REACT_APP_API_URL + `/quizzes/${quizId}/public`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPublic: true }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to publish quiz");
      toast.success("Quiz published successfully");
      // Reload quiz info
      setQuiz((prev) => ({ ...prev, isPublic: true }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Handler for unpublish
  const handleUnpublish = async () => {
    setActionLoading(true);
    try {
      const res = await fetch(
        process.env.REACT_APP_API_URL + `/quizzes/${quizId}/public`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isPublic: false }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to unpublish quiz");
      toast.success("Quiz set to private");
      setQuiz((prev) => ({ ...prev, isPublic: false }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px] pt-[90px]">
        <SpaceLoadingAnimation
          w={400}
          h={400}
          text="Searching For Quiz From Earth..."
        />
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="min-h-screen  pt-20 px-4">
        <div className="max-w-4xl mx-auto text-center text-white">
          <p className="text-xl font-semibold mb-4">
            {error || "Failed to load quiz"}
          </p>
          <button
            onClick={() => navigate("/practice")}
            className="px-4 py-2 bg-white/5 rounded-lg hover:bg-white/20 transition-colors"
          >
            Back to Practice
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-[90px] px-4 pb-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate("/practice")}
            className="flex items-center space-x-2 text-white hover:text-white/80 transition-colors"
          >
            <FaArrowLeft />
            <span>Back to Practice</span>
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/practice/play/${quizId}`)}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#4a3b8a] to-[#a78bfa]
             hover:brightness-110 text-white font-semibold shadow-lg
             shadow-[#7f5af0]/30
             transition-all transform hover:scale-105 flex items-center justify-center space-x-3"
            >
              <FaGamepad />
              <span>Play Quiz</span>
            </button>

            {user?.id === quiz?.creator && (
              <>
                {quiz.isPublic ? (
                  <button
                    onClick={handleUnpublish}
                    disabled={actionLoading}
                    className="flex items-center space-x-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-all transform hover:scale-105 disabled:opacity-60"
                  >
                    <FaGlobe />
                    <span>Unpublish</span>
                  </button>
                ) : (
                  <button
                    onClick={handlePublish}
                    disabled={actionLoading}
                    className="flex items-center space-x-2 px-4 py-2 bg-[#7f5af0] hover:bg-[#a78bfa] text-white rounded-lg transition-all transform hover:scale-105 disabled:opacity-60"
                  >
                    <FaGlobe />
                    <span>Publish</span>
                  </button>
                )}
                <button
                  onClick={handleDelete}
                  disabled={actionLoading}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all transform hover:scale-105 disabled:opacity-60"
                >
                  <FaTrash />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Quiz Info */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 mb-8 shadow-lg shadow-black/20 border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center space-x-2">
            <FaGamepad className="text-[#a78bfa] animate-pulse text-5xl" />
            <span className="text-[#a78bfa]">{quiz.title}</span>
          </h1>
          <p className="text-white/70 mb-4 italic">{quiz.description}</p>
          <div className="flex items-center space-x-4 text-white/60 text-sm">
            <span>🧠 {quiz.questions.length} questions</span>
            {quiz.isPublic ? (
              <span className="bg-[#7f5af0]/80 text-white px-3 py-1 rounded-full text-xs font-semibold">
                Published
              </span>
            ) : (
              <span className="bg-yellow-500/80 text-white px-3 py-1 rounded-full text-xs font-semibold">
                Private
              </span>
            )}
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-6">
          {quiz.questions.map((question, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white/5 backdrop-blur-xl rounded-xl p-6 shadow-md border border-white/20 shadow-black/20"
            >
              <div className="flex justify-between items-center mb-2 text-white/60 text-sm">
                <span>Question {index + 1}</span>
                <span className="italic">{question.type}</span>
              </div>

              <h3 className="text-xl font-bold text-white mb-4">
                {question.text}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {question.options.map((option, optIndex) => {
                  const isCorrect = optIndex === question.correctAnswer;
                  return (
                    <div
                      key={optIndex}
                      className={`p-4 rounded-lg flex items-center text-white transition-all
                      ${
                        isCorrect
                          ? "bg-[#a78bfa]/50 border-2 border-[#a78bfa]"
                          : "bg-white/5 border border-white/10"
                      }`}
                    >
                      <span className="text-sm">{option}</span>
                      {isCorrect && (
                        <FaCheck className="ml-auto text-[#a78bfa] animate-pulse" />
                      )}
                    </div>
                  );
                })}
              </div>

              {question.explanation && (
                <div className="mt-4 text-white/70 italic text-sm border-t border-white/10 pt-3">
                  💡 Explanation: {question.explanation}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ViewQuiz;
