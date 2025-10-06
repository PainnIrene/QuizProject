// File: components/GamePlay/QuestionScreen.jsx
import { motion } from "framer-motion";
import classNames from "classnames";
import { MdCheckCircle, MdCancel } from "react-icons/md";
import { HiSparkles } from "react-icons/hi2";
import ProgressBar from "../ProgressBar";

const optionVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.1, duration: 0.3 },
  }),
};

const QuestionScreen = ({
  question,
  questionNumber,
  totalQuestions,
  timeLeft,
  timePerQuestion,
  selectedAnswer,
  handleAnswerSelect,
  showResult,
  result,
  phase,
  timeBonus,
}) => {
  if (!question || !question.options) return null;

  return (
    <div className="min-h-screen w-full py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-white mb-2">
            <span className="text-xl font-semibold">
              Question {questionNumber}/{totalQuestions}
            </span>
            <span className="text-xl font-semibold">{timeLeft}s</span>
          </div>
          <ProgressBar
            current={timeLeft}
            total={timePerQuestion}
            phase={phase}
          />
        </div>

        {/* Result Banner */}
        {showResult && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={classNames(
              "mb-6 p-4 rounded-xl text-center",
              selectedAnswer === result.correctAnswer
                ? "bg-[#7f5af0]/20 border-2 border-[#7f5af0] text-[#7f5af0]"
                : "bg-red-500/20 border-2 border-red-500"
            )}
          >
            <div className="text-2xl font-bold mb-2 flex items-center justify-center space-x-3">
              {selectedAnswer === result.correctAnswer ? (
                <>
                  <MdCheckCircle className="text-green-400 text-3xl" />
                  <span className="text-green-400">
                    Correct! +1000 base points
                  </span>
                </>
              ) : (
                <>
                  <MdCancel className="text-red-400 text-3xl" />
                  <span className="text-red-400">Wrong! +0 points</span>
                </>
              )}
            </div>
            {selectedAnswer === result.correctAnswer && timeBonus > 0 && (
              <div className="text-blue-400 flex items-center justify-center space-x-2">
                <HiSparkles className="text-blue-300 text-xl animate-pingSlow" />
                <span>Time Bonus: +{timeBonus} points</span>
              </div>
            )}
          </motion.div>
        )}

        {/* Question */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white">
            {questionNumber}. {question.text}
          </h2>
        </div>

        {/* Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((option, index) => {
            const isCorrectAnswer =
              showResult && index === result?.correctAnswer;
            const isSelectedAnswer = selectedAnswer === index;
            const isWrongAnswer =
              showResult && isSelectedAnswer && !isCorrectAnswer;

            return (
              <motion.button
                key={index}
                variants={optionVariants}
                custom={index}
                whileHover={
                  !showResult && selectedAnswer === null && { scale: 1.02 }
                }
                whileTap={!showResult && { scale: 0.98 }}
                onClick={() => !showResult && handleAnswerSelect(index)}
                disabled={showResult || selectedAnswer !== null}
                className={classNames(
                  "w-full p-4 rounded-xl text-left transition-all duration-300 ease-out transform hover:scale-[1.02]",
                  "flex items-center space-x-4 min-h-[60px] backdrop-blur-md",
                  {
                    "bg-white/20 text-white hover:bg-white/30":
                      !showResult && !isSelectedAnswer,
                    "bg-blue-500 text-white": !showResult && isSelectedAnswer,
                    "bg-[#7f5af0]/20 border-[#7f5af0] text-[#7f5af0]":
                      isCorrectAnswer,
                    "bg-red-500/20 border-2 border-red-500 text-red-400":
                      isWrongAnswer,
                    "bg-white/10 text-white/70":
                      showResult && !isCorrectAnswer && !isWrongAnswer,
                    "cursor-not-allowed": showResult || selectedAnswer !== null,
                    "animate-shake": showResult && isWrongAnswer,
                  }
                )}
              >
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <span className="text-base font-semibold">
                    {String.fromCharCode(65 + index)}
                  </span>
                </div>
                <span className="flex-grow font-medium text-base md:text-lg">
                  {option}
                </span>
                {showResult && (
                  <span className="text-xl shrink-0">
                    {isCorrectAnswer && (
                      <MdCheckCircle className="text-[#7f5af0]" />
                    )}
                    {isWrongAnswer && <MdCancel className="text-red-400" />}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuestionScreen;
