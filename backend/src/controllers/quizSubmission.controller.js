import QuizSubmission from "../models/QuizSubmission.js";

export const getSubmissionDetail = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const submission = await QuizSubmission.findById(submissionId)
      .populate("quiz_id")
      .populate("user_id");

    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    if (!req.user || !req.user.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!submission.user_id || !submission.user_id._id) {
      return res.status(500).json({ message: "Submission missing user info" });
    }

    if (submission.user_id._id.toString() !== req.user.userId.toString()) {
      return res
        .status(403)
        .json({ message: "You are not allowed to view this submission." });
    }

    if (!submission.quiz_id || !submission.quiz_id.questions) {
      return res.status(500).json({ message: "Quiz data is incomplete." });
    }

    // Nếu thiếu mảng answers, hoặc khác length → fallback
    const answers = Array.isArray(submission.answers) ? submission.answers : [];

    res.json({
      submission: {
        _id: submission._id,
        quiz_id: submission.quiz_id, // truyền thẳng về object gốc
        score: submission.score,
        correct_answers: submission.correct_answers,
        total_questions: submission.total_questions,
        duration: submission.duration,
        completed_at: submission.completed_at,
        answers,
      },
    });
  } catch (err) {
    console.error("Error in getSubmissionDetail:", err);
    res.status(500).json({ message: err.message || "Internal server error" });
  }
};
