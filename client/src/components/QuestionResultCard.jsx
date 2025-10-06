import React from "react";

const QuestionResultCard = ({ question, index, userAnswerText, isCorrect }) => {
  const correctAnswerText = question.options[question.correctAnswer];

  return (
    <div
      className={`bg-white/10 backdrop-blur-lg rounded-xl p-6 transition-all duration-300
        ${
          isCorrect
            ? "border border-green-500/30 shadow-green-500/10"
            : "border border-red-500/30 shadow-red-500/10"
        }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-medium
          ${
            isCorrect
              ? "bg-green-500/20 text-green-400"
              : "bg-red-500/20 text-red-400"
          }`}
        >
          {index + 1}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-medium text-white mb-4">
            {question.text}
          </h3>
          <div className="grid gap-3">
            {question.options.map((option, optionIndex) => {
              const isCorrectOption = option === correctAnswerText;
              const isUserChoice = option === userAnswerText;

              return (
                <div
                  key={optionIndex}
                  className={`p-3 rounded-lg border flex items-center gap-3
                    ${
                      isCorrectOption
                        ? "border-green-500/50 bg-green-500/10"
                        : isUserChoice && !isCorrect
                        ? "border-red-500/50 bg-red-500/10"
                        : "border-white/10 bg-white/5"
                    }`}
                >
                  <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm border border-white/20">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span
                    className={`flex-1 ${
                      isCorrectOption
                        ? "text-green-400"
                        : isUserChoice && !isCorrect
                        ? "text-red-400"
                        : "text-white/80"
                    }`}
                  >
                    {option}
                  </span>
                </div>
              );
            })}
          </div>

          {question.explanation && (
            <div className="mt-4 text-white/70 italic text-sm">
              Explanation: {question.explanation}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionResultCard;
