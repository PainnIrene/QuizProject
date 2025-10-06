import mongoose from "mongoose";

const QuizSetSchema = new mongoose.Schema({
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String },
  isPublic: { type: Boolean, default: true },
  language: { type: String, default: "en" },
  questions: [
    {
      question: { type: String, required: true },
      options: [{ type: String, required: true }],
      correctAnswer: { type: Number, required: true },
      explanation: { type: String },
    },
  ],
  playCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

// Add indexes for performance
QuizSetSchema.index({ isPublic: 1, createdAt: -1 }); // For public quiz queries
QuizSetSchema.index({ creator: 1, createdAt: -1 }); // For user's quiz queries
QuizSetSchema.index({ title: "text", description: "text" }); // For text search
QuizSetSchema.index({ playCount: -1 }); // For popular quizzes
QuizSetSchema.index({ isPublic: 1, title: 1 }); // For filtered searches

QuizSetSchema.statics.increasePlayCount = function (quizSetId) {
  return this.updateOne({ _id: quizSetId }, { $inc: { playCount: 1 } });
};

export default mongoose.model("QuizSet", QuizSetSchema);
