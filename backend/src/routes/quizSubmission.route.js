import express from "express";
import { getSubmissionDetail } from "../controllers/quizSubmission.controller.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
const router = express.Router();
router.get("/:submissionId", authenticateUser, getSubmissionDetail);

export default router;
