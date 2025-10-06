import { useState, useRef, useEffect } from "react";
import { FaTimes, FaRobot } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import ReactFlagsSelect from "react-flags-select";
import SpaceLoadingAnimation from "./SpaceLoadingAnimation";
const GenerateQuizModal = ({ isOpen, onClose, onQuizGenerated, onSuccess }) => {
  const [topic, setTopic] = useState("");
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);
  const [country, setCountry] = useState("US");
  const [loading, setLoading] = useState(false);
  const modalRef = useRef();
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose(); // 👈 Đóng modal
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/quizzes/generate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            topic,
            numberOfQuestions: parseInt(numberOfQuestions),
            language: country.toLowerCase(),
            country,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        onClose();
        if (onQuizGenerated) {
          const formattedQuiz = {
            _id: data.quizSet.id,
            title: data.quizSet.title,
            description: data.quizSet.description || topic,
            difficulty: "medium",
            questions: data.quizSet.questions.map((q) => ({
              text: q.question,
              options: q.options,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
            })),
            questionCount: data.quizSet.questions.length,
          };
          onQuizGenerated(formattedQuiz);
        }
        toast.success("Custom quiz generated successfully!", {
          position: "top-right",
          style: { background: "#10B981", color: "#fff" },
          icon: "🎯",
        });
        if (typeof onSuccess === "function") {
          onSuccess();
        }
      } else {
        throw new Error(data.message || "Failed to generate quiz");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white/10 backdrop-blur-md p-8 rounded-xl w-full max-w-md relative"
        ref={modalRef}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
        >
          <FaTimes size={24} />
        </button>

        <div className="mb-6 text-center">
          <div className="flex items-center justify-center mb-4">
            <FaRobot className="text-4xl text-[#7f5af0]" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">
            Generate Custom Quiz
          </h3>
          <p className="text-white/70">
            Let AI create a personalized quiz just for you
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <SpaceLoadingAnimation
                w={260}
                h={260}
                text="Generating Quiz..."
              />
            </div>
          ) : (
            <>
              <div>
                <label className="block text-white mb-2 font-medium">
                  Topic
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter quiz topic..."
                  className="w-full px-4 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white placeholder-white/50 outline-none focus:ring-2 focus:ring-[#7f5af0] transition-all border border-white/10"
                  required
                />
              </div>

              <div>
                <label className="block text-white mb-2 font-medium">
                  Number of Questions
                </label>
                <input
                  type="number"
                  value={numberOfQuestions}
                  onChange={(e) => setNumberOfQuestions(e.target.value)}
                  min="1"
                  max="20"
                  className="w-full px-4 py-3 rounded-lg bg-white/10 hover:bg-white/20 text-white outline-none focus:ring-2 focus:ring-[#7f5af0] transition-all border border-white/10"
                  required
                />
              </div>

              <div>
                <label className="block text-white mb-2 font-medium">
                  Country
                </label>
                <div className="w-full">
                  <ReactFlagsSelect
                    selected={country}
                    onSelect={(code) => setCountry(code)}
                    searchable
                    fullWidth={true}
                    alignOptionsToRight={false}
                    showSelectedLabel={true}
                    showOptionLabel={true}
                    showSecondaryOptionLabel={false}
                    showSecondarySelectedLabel={false}
                    customLabels={{}}
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl font-semibold text-white transition-all transform hover:scale-105 flex items-center justify-center space-x-2 ${
              loading
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-gradient-to-r from-[#4a3b8a] to-[#a78bfa] hover:brightness-110 shadow-md shadow-[#7f5af0]/30 ring-2 ring-[#7f5af0]"
            }`}
          >
            <FaRobot className={loading ? "animate-bounce" : ""} />
            <span>{loading ? "Generating..." : "Generate Quiz"}</span>
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default GenerateQuizModal;
