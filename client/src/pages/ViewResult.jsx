import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft, FaGamepad } from "react-icons/fa";

const ViewResult = () => {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/submissions/${submissionId}`,
          { withCredentials: true }
        );
        setSubmission(res.data.submission);
      } catch (err) {
        console.error("Error fetching result:", err);
        navigate("/practice");
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [submissionId, navigate]);

  if (loading || !submission) {
    return (
      <div className="text-white text-center mt-20">Loading result...</div>
    );
  }

  const {
    quiz_id: quiz,
    answers,
    correct_answers,
    total_questions,
    score,
    duration,
  } = submission;

  const questions = quiz?.questions || [];
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const avgTime =
    duration && total_questions ? Math.round(duration / total_questions) : null;

  return (
    <div className="max-w-4xl mx-auto p-6 text-white pt-[90px]">
      <button
        onClick={() => navigate("/practice")}
        className="flex items-center space-x-2 text-white hover:text-white/80 transition-colors"
      >
        <FaArrowLeft />
        <span>Back to Practice</span>
      </button>
      <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 mb-8 shadow-lg shadow-black/20 border border-white/10 mt-4">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center space-x-2">
          <FaGamepad className="text-[#a78bfa] animate-pulse text-5xl" />
          <span className="text-[#a78bfa]">{quiz.title}</span>
        </h1>
        {quiz.description && (
          <p className="text-white/70 mb-6">{quiz.description}</p>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8 text-lg font-medium text-white/90">
        <div className="bg-white/5 backdrop-blur-xl shadow-black/20 p-4 rounded-xl text-center">
          ✅ <div className="text-sm text-white/70">Correct</div>
          <div className="text-xl font-bold">
            {correct_answers} / {total_questions}
          </div>
        </div>
        <div className="bg-white/5 backdrop-blur-xl shadow-black/20 p-4 rounded-xl text-center">
          ⭐ <div className="text-sm text-white/70">Score</div>
          <div className="text-xl font-bold text-[#a78bfa] animate-pulse">
            {score}
          </div>
        </div>
        <div className="bg-white/5 backdrop-blur-xl shadow-black/20 p-4 rounded-xl text-center">
          🕒 <div className="text-sm text-white/70">Total Time</div>
          <div className="text-xl font-bold">{formatDuration(duration)}</div>
        </div>
        <div className="bg-white/5 backdrop-blur-xl shadow-black/20 p-4 rounded-xl text-center">
          ⏱ <div className="text-sm text-white/70">Avg Time/Question</div>
          <div className="text-xl font-bold">{avgTime}s</div>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, index) => {
          const selected =
            answers[index] !== null ? Number(answers[index]) : null;
          const correct = q.correctAnswer;

          return (
            <div
              key={index}
              className="bg-white/5 backdrop-blur-xl shadow-black/20 p-6 rounded-xl shadow-lg"
            >
              <h3 className="text-xl font-semibold mb-4">
                {index + 1}. {q.question}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {q.options.map((opt, i) => {
                  const isCorrect = i === correct;
                  const isSelected = i === selected;

                  let style = "border-white/10 bg-white/5";
                  if (selected === null) {
                    style = isCorrect
                      ? "border-[#a78bfa] bg-[#a78bfa]/50"
                      : "border-red-500 bg-red-500/50";
                  } else {
                    if (isCorrect) {
                      style = "border-[#a78bfa] bg-[#a78bfa]/50";
                    } else if (isSelected) {
                      style = "border-red-500 bg-red-500/50 ";
                    }
                  }

                  return (
                    <div
                      key={i}
                      className={`p-4 rounded-lg border ${style} transition-all duration-300`}
                    >
                      <div className="flex items-center gap-4">
                        <span className="w-8 h-8 bg-white/5 backdrop-blur-xl shadow-black/20 rounded-full flex items-center justify-center font-bold">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              {q.explanation && (
                <p className="mt-4 text-sm italic text-white/70 border-t border-white/20 pt-3">
                  💡 Explanation: {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ViewResult;
