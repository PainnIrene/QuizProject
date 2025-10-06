// Example of how to integrate caching
import express from "express";
import { cacheMiddleware, cacheService } from "../services/cache.service.js";
import {
  getAllPublicQuizzes,
  getQuizById,
} from "../controllers/quiz.controller.js";

const router = express.Router();

// Cache public quizzes for 3 minutes
router.get(
  "/public",
  cacheMiddleware((req) => {
    const { page = 1, limit = 12, q = "", sort = "createdAt" } = req.query;
    return `public_quizzes:${page}:${limit}:${q}:${sort}`;
  }, 180),
  getAllPublicQuizzes
);

// Cache individual quiz for 10 minutes
router.get(
  "/:id",
  cacheMiddleware((req) => `quiz:${req.params.id}`, 600),
  getQuizById
);

// Manual cache management example
router.post("/:id/submit", async (req, res) => {
  try {
    // Submit quiz logic here...

    // Invalidate related caches
    await cacheService.invalidateQuizCache(req.params.id, req.user.userId);

    res.json({ message: "Quiz submitted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Submission failed" });
  }
});

export default router;
