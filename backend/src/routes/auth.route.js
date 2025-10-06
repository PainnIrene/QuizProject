import express from "express";
import {
  registerController,
  loginController,
  logoutController,
  getAuthStatus,
  getActiveSessionsController,
  sendVerificationEmail,
  verifyVerificationEmailCode,
  sendResetPasswordCode,
  verifyResetPasswordCode,
} from "../controllers/auth.controller.js";
import {
  validateLoginInput,
  validateRegisterInput,
} from "../middlewares/validateAuth.middleware.js";
import { authenticateUser } from "../middlewares/auth.middleware.js";
const router = express.Router();

router.post("/register", validateRegisterInput, registerController);
router.post("/login", validateLoginInput, loginController);
router.get("/me", authenticateUser, getAuthStatus);
router.get("/sessions", authenticateUser, getActiveSessionsController);
router.post("/logout", authenticateUser, logoutController);

router.post("/email-verifications", sendVerificationEmail);
router.post("/email-verifications/verify", verifyVerificationEmailCode);

router.post("/password-resets", sendResetPasswordCode);
router.post("/password-resets/verify", verifyResetPasswordCode);

export default router;
