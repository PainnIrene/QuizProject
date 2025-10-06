import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import QuestionCard from "../components/QuestionCard";
import ProgressBar from "../components/ProgressBar";
import SpaceLoadingAnimation from "../components/SpaceLoadingAnimation";
import { toast } from "react-hot-toast";
import clsx from "clsx";

const PlayQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [showSettings, setShowSettings] = useState(true);
  const [timeLeft, setTimeLeft] = useState(10);
  const [thinkingTime, setThinkingTime] = useState(10);
  const [explanationTime, setExplanationTime] = useState(5);
  const [timedOut, setTimedOut] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const answersRef = useRef([]);
  const hasSubmitted = useRef(false);
  const startTimeRef = useRef(Date.now());
  const isAnswering = useRef(false);

  // Fetch quiz on load
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${process.env.REACT_APP_API_URL}/quizzes/${id}`,
          {
            withCredentials: true,
          }
        );
        setQuiz(res.data.quiz);
        setQuestions(res.data.quiz.questions);
      } catch (err) {
        console.error(err);
        navigate("/practice");
        toast.error("Quiz not found");
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id, navigate]);

  // Countdown timer logic
  useEffect(() => {
    if (showSettings) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (!locked) {
            handleAnswer(null);
          } else if (current < questions.length - 1) {
            goToNextQuestion();
          } else {
            submitResults();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [locked, current, showSettings, thinkingTime, explanationTime]);

  const handleAnswer = useCallback(
    (index) => {
      if (locked || !questions[current] || isAnswering.current) return;

      isAnswering.current = true;
      const question = questions[current];
      const isCorrect = index === question.correctAnswer;
      const selectedOption = index !== null ? index : null;

      setSelected(index);
      setLocked(true);
      if (index === null) setTimedOut(true);
      if (isCorrect) {
        setScore((prev) => prev + 10);
        setStreak((prev) => prev + 1);
      } else {
        setStreak(0);
      }

      answersRef.current.push({
        question: question.text,
        selected: selectedOption,
        correct: question.correctAnswer,
        explanation: question.explanation,
      });

      setTimeLeft(explanationTime);

      setTimeout(() => {
        isAnswering.current = false;
        if (current < questions.length - 1) {
          goToNextQuestion();
        } else {
          submitResults();
        }
      }, explanationTime * 1000);
    },
    [locked, current, questions, thinkingTime, explanationTime]
  );

  const goToNextQuestion = () => {
    setCurrent((prev) => prev + 1);
    setSelected(null);
    setLocked(false);
    setTimeLeft(thinkingTime);
    setTimedOut(false);
  };

  const submitResults = async () => {
    if (hasSubmitted.current) return;
    hasSubmitted.current = true;
    setIsSubmitting(true);

    const finalAnswers = answersRef.current.slice(0, questions.length);

    try {
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/quizzes/${id}/submit`,
        {
          answers: finalAnswers.map((a) => a.selected ?? null),
          startTime: startTimeRef.current,
        },
        { withCredentials: true }
      );
      navigate(`/result/${res.data.submission._id}`);
    } catch (err) {
      console.error("Submission failed:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!quiz) {
    return (
      <div className="text-white flex justify-center items-center h-screen">
        <SpaceLoadingAnimation
          w={400}
          h={400}
          text="Loading Quiz From Earth..."
        />
      </div>
    );
  }

  if (showSettings) {
    return (
      <div className="h-screen flex items-center justify-center px-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md w-full shadow-2xl text-white border border-white/20">
          <h2 className="text-4xl font-extrabold text-center mb-8">
            🎯 Quiz Settings
          </h2>

          <label className="block mb-8">
            <div className="flex justify-between mb-2 font-semibold">
              <span>⏱ Thinking Time</span>
              <span className="text-[#a78bfa]">{thinkingTime}s</span>
            </div>
            <input
              type="range"
              min="5"
              max="30"
              step="1"
              value={thinkingTime}
              onChange={(e) => setThinkingTime(Number(e.target.value))}
              className="w-full accent-[#a78bfa]"
            />
          </label>

          <label className="block mb-10">
            <div className="flex justify-between mb-2 font-semibold">
              <span>⏱ Explanation Time</span>
              <span className="text-[#7f5af0]">{explanationTime}s</span>
            </div>
            <input
              type="range"
              min="3"
              max="15"
              step="1"
              value={explanationTime}
              onChange={(e) => setExplanationTime(Number(e.target.value))}
              className="w-full accent-[#7f5af0]"
            />
          </label>

          <button
            onClick={() => {
              setTimeLeft(thinkingTime);
              setShowSettings(false);
            }}
            className="w-full py-3 text-lg font-bold rounded-xl bg-gradient-to-r from-[#4a3b8a] to-[#a78bfa] hover:brightness-110 shadow-lg shadow-[#7f5af0]/30
 hover:scale-105 transition-transform"
          >
            🚀 Start Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative text-white max-w-3xl mx-auto px-4 pt-[90px]">
      <ProgressBar current={current} total={questions.length} />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm sm:text-base mb-4 mt-4">
        <div className="flex items-center justify-center bg-white/10 px-3 py-1 rounded-full text-yellow-400 shadow-sm backdrop-blur-sm">
          🔥 Streak: <span className="ml-1 font-semibold">{streak}</span>
        </div>
        <div className="flex items-center justify-center bg-white/10 px-3 py-1 rounded-full text-white/80 shadow-sm backdrop-blur-sm">
          📖 {current + 1}/{questions.length}
        </div>
        <div className="flex items-center justify-center bg-white/10 px-3 py-1 rounded-full text-[#00ffcc] shadow-sm backdrop-blur-sm">
          ⭐ <span className="ml-1 font-semibold">{score}</span>
        </div>
        <div
          className={clsx(
            "flex items-center justify-center px-3 py-1 rounded-full shadow-sm backdrop-blur-sm font-semibold",
            timeLeft <= 3
              ? "bg-red-500/20 text-red-300 animate-pulse"
              : "bg-white/10 text-white"
          )}
        >
          ⏱ {timeLeft}s
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <QuestionCard
            question={questions[current]}
            selected={selected}
            locked={locked}
            onAnswer={handleAnswer}
            streak={streak}
            mode={locked ? "explain" : "thinking"}
            duration={locked ? explanationTime : thinkingTime}
            timedOut={timedOut}
            current={current}
          />
        </motion.div>
      </AnimatePresence>
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
          <SpaceLoadingAnimation
            w={300}
            h={300}
            text="Sending your answers to Earth..."
          />
        </div>
      )}
    </div>
  );
};

export default PlayQuiz;
