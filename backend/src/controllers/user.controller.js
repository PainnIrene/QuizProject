// controllers/user.controller.js
import User from "../models/User.js";
import { isValidEmail, isValidUsername } from "../utils/validators.js";
import { sendEmail } from "../services/emails/email.service.js";
import templates from "../services/emails/templates/index.js";
import { generateCode, hashCode } from "../utils/generateCode.js";
import { getRedisClient } from "../configs/redis.config.js";
import { AvatarService } from "../services/avatar.service.js";

export const getProfileController = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select(
      "email username avatarUrl"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfileController = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { username, email } = req.body;

    if (!username || !email) {
      return res.status(400).json({ message: "Missing fields" });
    }

    // Validate input format
    if (!isValidUsername(username)) {
      return res.status(400).json({
        message: "Invalid username (3-20 chars, a-z, 0-9, _)",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Check if username or email already exists (excluding current user)
    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
      _id: { $ne: userId },
    });

    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(400).json({ message: "Username already exists" });
      }
      if (existingUser.email === email) {
        return res.status(400).json({ message: "Email already exists" });
      }
    }

    // Only set isEmailVerified to false if email changed
    const emailChanged = user.email !== email;

    user.username = username;
    user.email = email;

    if (emailChanged) {
      user.isEmailVerified = false;
    }

    await user.save();

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
        level: user.level,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error.message);

    // Handle MongoDB duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        message: `${
          field.charAt(0).toUpperCase() + field.slice(1)
        } already exists`,
      });
    }

    res.status(500).json({ message: "Server error" });
  }
};

export const requestChangeEmailController = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { currentEmail, newEmail } = req.body;

    if (!currentEmail || !newEmail) {
      return res.status(400).json({ message: "Missing email fields" });
    }

    // Validate email format
    if (!isValidEmail(currentEmail) || !isValidEmail(newEmail)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Check if emails are the same
    if (currentEmail === newEmail) {
      return res
        .status(400)
        .json({ message: "New email must be different from current email" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Verify current email matches user's email
    if (user.email !== currentEmail) {
      return res
        .status(400)
        .json({ message: "Current email does not match your account" });
    }

    // Check if new email already exists
    const existingUser = await User.findOne({ email: newEmail });
    if (existingUser) {
      return res.status(400).json({ message: "New email already exists" });
    }

    // If current email is verified, send confirmation email
    if (user.isEmailVerified) {
      const redisKey = `change_email:${currentEmail}`;
      const redisClient = getRedisClient();

      // Check if there's already a pending request
      const existing = await redisClient.get(redisKey);
      if (existing) {
        const ttl = await redisClient.ttl(redisKey);
        return res.status(429).json({
          message: `Please wait ${ttl} seconds before requesting again.`,
          retryAfter: ttl,
        });
      }

      const code = generateCode();
      const hashed = hashCode(code);

      // Store in Redis with 15 minutes TTL
      await redisClient.set(
        redisKey,
        JSON.stringify({
          newEmail,
          hashedCode: hashed,
        }),
        { EX: 900 }
      ); // 15 minutes

      // Send confirmation email
      const confirmLink = `${
        process.env.FRONTEND_URL
      }/change-email?code=${code}&email=${encodeURIComponent(
        currentEmail
      )}&newEmail=${encodeURIComponent(newEmail)}`;
      const { subject, html } = templates.changeEmailTemplate({
        name: user.username,
        currentEmail,
        newEmail,
        confirmLink,
        code: code,
      });

      await sendEmail({
        to: currentEmail,
        subject,
        html,
      });

      return res.json({
        message: "Confirmation email sent to your current email address",
        requiresConfirmation: true,
      });
    } else {
      // If current email is not verified, allow direct change
      user.email = newEmail;
      user.isEmailVerified = false;
      await user.save();

      return res.json({
        message: "Email changed successfully",
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          isEmailVerified: user.isEmailVerified,
        },
        requiresConfirmation: false,
      });
    }
  } catch (error) {
    console.error("Request change email error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const confirmChangeEmailController = async (req, res) => {
  try {
    const { email, newEmail, code } = req.body;

    if (!email || !newEmail || !code) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const redisKey = `change_email:${email}`;
    const redisClient = getRedisClient();

    let stored;
    try {
      stored = await redisClient.get(redisKey);
    } catch (err) {
      console.error("❌ Redis error:", err);
      return res.status(500).json({ message: "Internal error" });
    }

    if (!stored) {
      return res
        .status(400)
        .json({ message: "Invalid or expired verification code" });
    }

    const data = JSON.parse(stored);
    if (data.newEmail !== newEmail || data.hashedCode !== hashCode(code)) {
      return res
        .status(400)
        .json({ message: "Invalid or expired verification code" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update email
    user.email = newEmail;
    user.isEmailVerified = false; // New email needs verification
    await user.save();

    // Clean up Redis
    await redisClient.del(redisKey);

    res.json({
      message: "Email changed successfully",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
      },
    });
  } catch (error) {
    console.error("Confirm change email error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const uploadAvatarController = async (req, res) => {
  try {
    const userId = req.user.userId;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Validate file
    AvatarService.validateFile(req.file);

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Delete old avatar if exists
    if (user.avatarUrl) {
      AvatarService.deleteAvatarFromUrl(user.avatarUrl);
    }

    // Upload new avatar
    const { url } = await AvatarService.uploadAvatar(req.file.buffer, userId);

    // Update user with new avatar URL
    user.avatarUrl = url;
    await user.save();

    res.status(200).json({
      message: "Avatar uploaded successfully",
      avatarUrl: url,
    });
  } catch (error) {
    console.error("Avatar upload error:", error);
    res.status(500).json({
      message: error.message || "Avatar upload failed",
    });
  }
};

export const deleteAvatarController = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!user.avatarUrl) {
      return res.status(400).json({ message: "No avatar to delete" });
    }

    // Delete from Minio
    await AvatarService.deleteAvatarFromUrl(user.avatarUrl);

    // Remove from user
    user.avatarUrl = null;
    await user.save();

    res.status(200).json({ message: "Avatar deleted successfully" });
  } catch (error) {
    console.error("Avatar delete error:", error);
    res.status(500).json({ message: "Avatar deletion failed" });
  }
};
