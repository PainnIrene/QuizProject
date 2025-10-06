// Example of how to integrate security middleware
import express from "express";
import {
  sanitizeInputs,
  validateQuizAnswers,
} from "../middlewares/sanitize.middleware.js";
import {
  validateCSRFToken,
  getCSRFToken,
} from "../middlewares/csrf.middleware.js";
import {
  apiRateLimit,
  authRateLimit,
  quizGenerationRateLimit,
} from "../middlewares/rateLimit.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Apply global middleware
router.use(sanitizeInputs); // Sanitize all inputs
router.use(apiRateLimit); // General rate limiting

// CSRF token endpoint
router.get("/csrf-token", getCSRFToken);

// Auth routes with stricter rate limiting
router.use("/auth", authRateLimit);
router.post("/auth/login", validateCSRFToken, loginController);
router.post("/auth/register", validateCSRFToken, registerController);

// Protected routes
router.use("/quizzes", authMiddleware); // Require authentication

// Quiz generation with special rate limiting
router.post(
  "/quizzes/generate",
  validateCSRFToken,
  quizGenerationRateLimit,
  generateQuizSet
);

// Quiz submission with answer validation
router.post(
  "/quizzes/:id/submit",
  validateCSRFToken,
  validateQuizAnswers,
  submitQuiz
);

export default router;
