import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const QuestionCard = ({
  question,
  selected,
  locked,
  onAnswer,
  streak,
  mode,
  duration,
  timedOut,
  current,
}) => {
  const ref = useRef();

  // Shake if wrong
  useEffect(() => {
    if (locked && selected !== null && selected !== question.correctAnswer) {
      ref.current?.classList.add("animate-shake");
      setTimeout(() => {
        ref.current?.classList.remove("animate-shake");
      }, 500);
    }
  }, [locked, selected, question.correctAnswer]);

  return (
    <div
      ref={ref}
      className="relative bg-white/10 rounded-xl p-6 shadow-lg overflow-hidden"
    >
      <div className="relative h-2 bg-white/10 rounded-full overflow-hidden mb-6">
        <div
          key={mode + "-" + current + "-" + locked} // 👈 đảm bảo mỗi lần câu hỏi/thời gian thay đổi đều tạo lại bar mới
          className={`h-full ${
            mode === "thinking" ? "bg-yellow-400" : "bg-blue-400"
          } animate-progressShrink`}
          style={{
            "--tw-animation-duration": `${duration}s`, // dùng custom variable Tailwind hiểu được
          }}
        ></div>
      </div>

      {/* Streak Display */}
      <AnimatePresence>
        {streak > 1 && (
          <motion.div
            key={streak}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-4 left-4 bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-md animate-pulse"
          >
            🔥 {streak}x Streak!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question Text */}
      <h2 className="text-2xl mb-6 font-bold text-white">{question.text}</h2>

      {/* Options */}
      <div className="grid gap-4">
        {question.options.map((opt, index) => {
          const isCorrect = index === question.correctAnswer;
          const isSelected = index === selected;

          let classes =
            "p-4 rounded-lg transition-all duration-300 ease-in-out ";

          if (!locked) {
            // Chưa chọn / chưa timeout: border mờ, hover
            classes += "border border-white/10 hover:bg-white/5";
          } else if (locked && timedOut) {
            // TIMEOUT THÌ VÀO CHẾ ĐỘ: đúng xanh, sai đỏ
            if (isCorrect) {
              classes += "border-2 border-[#a78bfa] bg-[#a78bfa]/20";
            } else {
              classes += "border-2 border-red-500 bg-red-500/20";
            }
          } else {
            // CLICK SAI: chỉ highlight option chọn sai
            if (isCorrect) {
              classes += "border-2 border-[#a78bfa] bg-[#a78bfa]/20";
            } else if (isSelected) {
              classes += "border-2 border-red-500 bg-red-500/20";
            } else {
              classes += "border border-white/10 bg-white/5";
            }
          }

          return (
            <button
              key={index}
              disabled={locked}
              onClick={() => onAnswer(index)}
              className={classes}
            >
              <div className="flex gap-4 items-center text-white">
                <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">
                  {String.fromCharCode(65 + index)}
                </span>
                <span className="text-left">{opt}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {locked && question.explanation && (
        <div className="mt-6 text-white/80 italic border-t border-white/20 pt-4">
          💡 <strong>Explanation:</strong> {question.explanation}
        </div>
      )}
    </div>
  );
};

export default QuestionCard;
