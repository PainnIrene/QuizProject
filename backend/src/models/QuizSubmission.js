import mongoose from "mongoose";

const quizSubmissionSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  quiz_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "QuizSet",
    required: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  correct_answers: {
    type: Number,
    required: true,
    default: 0,
  },
  total_questions: {
    type: Number,
    required: true,
  },
  answers: [
    {
      type: String,
    },
  ],
  completed_at: {
    type: Date,
    default: Date.now,
  },
  duration: {
    type: Number, // in seconds
    required: false,
  },
});

// Add indexes for performance
quizSubmissionSchema.index({ user_id: 1, completed_at: -1 }); // User submissions
quizSubmissionSchema.index({ quiz_id: 1, completed_at: -1 }); // Quiz submissions
quizSubmissionSchema.index({ score: -1 }); // High scores

export default mongoose.model("QuizSubmission", quizSubmissionSchema);
