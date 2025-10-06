import QuizSet from "../models/QuizSet.js";
import { generateQuiz } from "../configs/gemini.config.js";
import mongoose from "mongoose";
import QuizSubmission from "../models/QuizSubmission.js";
// GET /api/quizzes/list
export const getAllPrivateQuizzes = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      sort = "createdAt",
      order = "desc",
    } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Validate pagination parameters
    const validatedPage = Math.max(1, parseInt(page));
    const validatedLimit = Math.min(50, Math.max(1, parseInt(limit))); // Max 50 items per page

    const filter = { creator: req.user.userId };

    // Use lean() for better performance when we don't need full Mongoose documents
    const quizzes = await QuizSet.find(filter)
      .select(
        "title description language createdAt playCount questions.length isPublic"
      ) // Only select needed fields
      .sort({ [sort]: order === "asc" ? 1 : -1 })
      .skip((validatedPage - 1) * validatedLimit)
      .limit(validatedLimit)
      .lean(); // Use lean for better performance

    // Get total count for pagination
    const total = await QuizSet.countDocuments(filter);

    // Add question count to each quiz
    const quizzesWithCount = quizzes.map((quiz) => ({
      ...quiz,
      questionCount: quiz.questions?.length || 0,
    }));

    res.json({
      quizzes: quizzesWithCount,
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total,
        totalPages: Math.ceil(total / validatedLimit),
        hasNext: validatedPage < Math.ceil(total / validatedLimit),
        hasPrev: validatedPage > 1,
      },
    });
  } catch (error) {
    console.error("Get private quizzes error:", error);
    res.status(500).json({
      message: "Error fetching quizzes",
      error: error.message,
    });
  }
};
// GET /api/quizzes/public
export const getAllPublicQuizzes = async (req, res) => {
  console.log("getAllPublicQuizzes");
  try {
    const {
      q,
      sort = "createdAt",
      order = "desc",
      page = 1,
      limit = 12,
    } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = { isPublic: true };

    if (q && typeof q === "string") {
      // Escape special regex characters to prevent injection
      const escapedQuery = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: escapedQuery, $options: "i" };
    }

    const quizzes = await QuizSet.find(filter)
      .sort({ [sort]: order === "asc" ? 1 : -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await QuizSet.countDocuments(filter);

    res.json({
      quizzes,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching quizzes", error: error.message });
  }
};
// GET /api/quizzes/:id
export const getQuizById = async (req, res) => {
  try {
    const quizSet = await QuizSet.findById(req.params.id);
    if (!quizSet) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    // Access control: only allow if public or owner
    const isOwner = quizSet.creator.toString() === req.user.userId;
    if (!quizSet.isPublic && !isOwner) {
      return res.status(403).json({ message: "Access denied" });
    }

    const formattedQuiz = {
      _id: quizSet._id,
      creator: quizSet.creator,
      title: quizSet.title,
      isPublic: quizSet.isPublic,
      description: quizSet.description,
      language: quizSet.language,
      questions: quizSet.questions.map((q) => ({
        text: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      })),
      questionCount: quizSet.questions.length,
    };

    res.json({ quiz: formattedQuiz });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching quiz",
      error: error.message,
    });
  }
};

// POST /api/quizzes/generate
export const generateQuizSet = async (req, res) => {
  try {
    const { topic, numberOfQuestions, language = "en" } = req.body;
    const userId = req.user.userId;

    // Input validation
    if (!topic || typeof topic !== "string" || topic.trim().length < 3) {
      return res.status(400).json({
        message: "Topic must be at least 3 characters long",
      });
    }

    if (!numberOfQuestions || numberOfQuestions < 1 || numberOfQuestions > 20) {
      return res.status(400).json({
        message: "Number of questions must be between 1 and 20",
      });
    }

    if (!["en", "vi", "fr", "es", "de"].includes(language)) {
      return res.status(400).json({
        message: "Unsupported language",
      });
    }

    // Rate limiting check (simple implementation)
    const recentQuizzes = await QuizSet.countDocuments({
      creator: userId,
      createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) }, // Last hour
    });

    if (recentQuizzes >= 5) {
      return res.status(429).json({
        message:
          "Too many quizzes generated. Please wait before creating more.",
      });
    }
    console.log(
      "generate " +
        topic +
        " " +
        numberOfQuestions +
        " questions" +
        " in " +
        language
    );

    // Gọi Gemini để sinh quiz
    const questions = await generateQuiz(topic, numberOfQuestions, language);

    const quizSet = new QuizSet({
      creator: userId,
      title: `Quiz about ${topic}`,
      description: `A generated quiz about ${topic}`,
      language,
      isPublic: false,
      questions: questions.map((q) => ({
        question: q.question_text,
        options: [q.answer_a, q.answer_b, q.answer_c, q.answer_d],
        correctAnswer: ["A", "B", "C", "D"].indexOf(q.correct_answer),
        explanation: q.explanation || "",
      })),
    });

    await quizSet.save();

    res.status(201).json({
      message: "Quiz generated successfully",
      quizSet: {
        id: quizSet._id,
        title: quizSet.title,
        description: quizSet.description,
        language: quizSet.language,
        questions: quizSet.questions,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to generate quiz",
      error: error.message,
    });
  }
};
export const submitQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { answers, startTime } = req.body;

    const quiz = await QuizSet.findById(id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    if (!quiz.isPublic && quiz.creator.toString() !== userId.toString()) {
      return res
        .status(403)
        .json({ message: "You are not allowed to submit this quiz." });
    }
    console.log("answers:", answers);
    console.log("answers.length:", answers.length);
    console.log("quiz.questions.length:", quiz.questions.length);
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return res.status(400).json({ message: "Invalid answer list." });
    }

    const correctAnswers = quiz.questions.map((q) => q.correctAnswer);
    const totalQuestions = quiz.questions.length;

    let correct = 0;
    answers.forEach((a, i) => {
      if (a === correctAnswers[i]) correct++;
    });

    const score = Math.round((correct / totalQuestions) * 100);

    const completedAt = new Date();
    const duration = startTime
      ? Math.floor((completedAt - new Date(startTime)) / 1000)
      : null;

    // Validate quiz_id before creating submission
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid quiz ID" });
    }

    const submission = new QuizSubmission({
      user_id: userId,
      quiz_id: id,
      score,
      correct_answers: correct,
      total_questions: totalQuestions,
      answers,
      completed_at: completedAt,
      duration,
    });

    await submission.save();

    // Update play count asynchronously (non-blocking)
    QuizSet.increasePlayCount(id).catch((err) =>
      console.error("Failed to update play count:", err)
    );

    res.status(201).json({
      message: "Submitted successfully",
      submission: {
        id: submission._id,
        score: submission.score,
        correct_answers: submission.correct_answers,
        total_questions: submission.total_questions,
        completed_at: submission.completed_at,
        duration: submission.duration,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/quizzes/:id
export const deleteQuiz = async (req, res) => {
  try {
    const quiz = await QuizSet.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (quiz.creator.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "You are not allowed to delete this quiz." });
    }
    await quiz.deleteOne();
    res.json({ message: "Quiz deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to delete quiz", error: error.message });
  }
};

// PATCH /api/quizzes/:id/public
export const setQuizPublicStatus = async (req, res) => {
  try {
    const quiz = await QuizSet.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    if (quiz.creator.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "You are not allowed to update this quiz." });
    }
    if (typeof req.body.isPublic !== "boolean") {
      return res.status(400).json({ message: "isPublic must be boolean" });
    }
    quiz.isPublic = req.body.isPublic;
    await quiz.save();
    res.json({ message: "Quiz public status updated", quiz });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to update quiz", error: error.message });
  }
};

// GET /api/quizzes/available
// GET /api/quizzes/available
export const getAllAvailableQuizzes = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { limit = 9, search = "", page = 1 } = req.query;

    const parsedLimit = parseInt(limit);
    const parsedPage = parseInt(page);
    const skip = (parsedPage - 1) * parsedLimit;

    const query = {
      $or: [{ isPublic: true }, { creator: userId }],
    };

    if (search) {
      const searchRegex = new RegExp(search, "i");
      query.$and = [
        {
          $or: [
            { title: { $regex: searchRegex } },
            { description: { $regex: searchRegex } },
            { difficulty: { $regex: searchRegex } },
          ],
        },
      ];
    }

    const total = await QuizSet.countDocuments(query);

    const quizzes = await QuizSet.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parsedLimit);

    res.json({
      quizzes,
      total,
      page: parsedPage,
      totalPages: Math.ceil(total / parsedLimit),
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching available quizzes",
      error: error.message,
    });
  }
};

// GET /api/quizzes/sections
export const getQuizSetSections = async (req, res) => {
  try {
    const sections = await QuizSet.aggregate([
      {
        $facet: {
          mostRecent: [
            { $match: { isPublic: true } },
            { $sort: { createdAt: -1 } },
            { $limit: 20 },
            { $addFields: { numberOfQuestions: { $size: "$questions" } } },
            { $project: { questions: 0 } },
          ],
          mostPlayed: [
            { $match: { isPublic: true } },
            { $sort: { playCount: -1 } },
            { $limit: 20 },
            { $addFields: { numberOfQuestions: { $size: "$questions" } } },
            { $project: { questions: 0 } },
          ],
        },
      },
    ]);

    const quizSections = [
      {
        title: "Most Public Recent",
        key: "mostRecent",
        quizzes: sections[0].mostRecent,
      },
      {
        title: "Most Played",
        key: "mostPlayed",
        quizzes: sections[0].mostPlayed,
      },
    ];

    res.json(quizSections);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
