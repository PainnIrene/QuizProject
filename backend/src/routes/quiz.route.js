import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  generateQuizSet,
  getAllPrivateQuizzes,
  getQuizById,
  submitQuiz,
  deleteQuiz,
  setQuizPublicStatus,
  getAllAvailableQuizzes,
  getQuizSetSections,
  getAllPublicQuizzes,
} from "../controllers/quiz.controller.js";

const router = express.Router();

// Tạo quiz mới bằng Gemini (POST /api/quizzes/generate)
router.post("/generate", authenticateUser, generateQuizSet);

// Lấy danh sách quiz riêng tư của user (GET /api/quizzes/list)
router.get("/list", authenticateUser, getAllPrivateQuizzes);
// Lấy danh sách quiz công khai (GET /api/quizzes/public)
router.get("/public", getAllPublicQuizzes);
// Lấy danh sách quiz công khai và quiz riêng tư của user (GET /api/quizzes/available)
router.get("/available", authenticateUser, getAllAvailableQuizzes);
// Lấy các dach sách quiz cho Home
router.get("/sections", getQuizSetSections);

// Lấy chi tiết một quiz cụ thể (GET /api/quizzes/:id)
router.get("/:id", authenticateUser, getQuizById);
router.post("/:id/submit", authenticateUser, submitQuiz);
router.delete("/:id", authenticateUser, deleteQuiz);
router.patch("/:id/public", authenticateUser, setQuizPublicStatus);

export default router;
