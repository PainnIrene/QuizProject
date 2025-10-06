import express from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import {
  uploadAvatar,
  handleUploadError,
} from "../middlewares/upload.middleware.js";
import {
  getProfileController,
  updateProfileController,
  requestChangeEmailController,
  confirmChangeEmailController,
  uploadAvatarController,
  deleteAvatarController,
} from "../controllers/user.controller.js";

const router = express.Router();

router.get("/profile", authenticateUser, getProfileController);
router.put("/profile", authenticateUser, updateProfileController);
router.post("/email-changes", authenticateUser, requestChangeEmailController);
router.post("/email-changes/verify", confirmChangeEmailController);

// Avatar routes
router.post(
  "/avatar/upload",
  authenticateUser,
  uploadAvatar,
  handleUploadError,
  uploadAvatarController
);

router.delete("/avatar/delete", authenticateUser, deleteAvatarController);

export default router;
