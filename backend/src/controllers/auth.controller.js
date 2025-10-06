import User from "../models/User.js";
import { randomUUID } from "crypto";
import { hashedPassword, comparePassword } from "../utils/password.js";
import { generateAccessToken, generateRefreshToken } from "../utils/jwt.js";
import { setAuthCookies, clearAuthCookies } from "../utils/cookie.js";
import { storeRefreshToken } from "../utils/redis.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { getRedisClient } from "../configs/redis.config.js";
import { sendEmail } from "../services/emails/email.service.js";
import templates from "../services/emails/templates/index.js";
import { generateCode, hashCode } from "../utils/generateCode.js";

export const registerController = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists)
      return res.status(400).json({ message: "User already exists" });

    const hashed = await hashedPassword(password);
    const user = new User({ username, email, password: hashed });
    await user.save();

    const { welcomeTemplate } = templates;
    const { subject, html } = welcomeTemplate({ name: username });

    res.status(201).json({ message: "User created successfully" });

    sendEmail({ to: email, subject, html });
  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const loginController = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const isValid = await comparePassword(password, user.password);

  if (!isValid) return res.status(401).json({ message: "Invalid credentials" });

  const tokenId = randomUUID();
  const accessToken = generateAccessToken({ userId: user._id }, tokenId);
  const refreshToken = generateRefreshToken({ userId: user._id }, tokenId);

  const ip = req.ip || req.connection.remoteAddress;
  const ua = req.headers["user-agent"];

  await storeRefreshToken(user._id.toString(), tokenId, refreshToken, ip, ua);

  setAuthCookies(res, accessToken, refreshToken);

  res.json({
    message: "Login successful",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
      avatarUrl: user.avatarUrl,
    },
  });
};

export const getAuthStatus = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);

    if (!user) return res.status(401).json({ message: "User not found" });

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
    console.error("Auth check error:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};
export const getActiveSessionsController = async (req, res) => {
  const redis = getRedisClient();
  const userId = req.user.userId;
  const jti = req.user.jwt;
  const keys = await redis.keys(`refresh:${userId}:*`);
  const sessions = [];

  for (const key of keys) {
    const raw = await redis.get(key);
    if (!raw) continue;

    const tokenId = key.split(":")[2];
    const data = JSON.parse(raw);

    sessions.push({
      id: tokenId,
      ipAddress: data.ip,
      userAgent: data.ua,
      session_start: data.session_start,
      lastActive: data.issued_at,
    });
  }

  const currentJti = req.token?.jti;
  // console.log("REQ TOken", req.token);

  res.json({
    sessions,
    currentSessionId: currentJti || null,
  });
};
export const logoutController = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const currentTokenId = req.token?.jti;
    const { sessionId, all } = req.body || {};

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const redis = getRedisClient();

    // Logout all sessions
    if (all) {
      const keys = await redis.keys(`refresh:${userId}:*`);
      for (const key of keys) {
        await redis.del(key);
      }
      clearAuthCookies(res);
      return res.json({ message: "Logged out all sessions" });
    }

    // Logout specific session
    if (sessionId) {
      const key = `refresh:${userId}:${sessionId}`;
      const deleted = await redis.del(key);

      if (deleted) {
        return res.json({ message: "Session logged out" });
      } else {
        return res.status(404).json({ message: "Session not found" });
      }
    }

    // Logout current session
    if (currentTokenId) {
      const key = `refresh:${userId}:${currentTokenId}`;
      await redis.del(key);
    }

    clearAuthCookies(res);
    return res.json({ message: "Logged out current session" });
  } catch (error) {
    console.error("Unified logout error:", error.message);
    return res.status(500).json({ message: "Logout failed" });
  }
};
export const sendVerificationEmail = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  if (user.isEmailVerified) {
    return res.status(400).json({ message: "Email already verified" });
  }

  const redisKey = `verify_code:${email}`;
  let redisClient;
  try {
    redisClient = getRedisClient();
  } catch (err) {
    console.error("❌ Redis client not initialized:", err);
    return res
      .status(500)
      .json({ message: "Internal error. Please try again later." });
  }

  try {
    const existing = await redisClient.get(redisKey);
    if (existing) {
      const ttl = await redisClient.ttl(redisKey);
      return res.status(429).json({
        message: `Verification code already sent. Please wait ${ttl} seconds.`,
        retryAfter: ttl,
      });
    }
  } catch (err) {
    console.error("❌ Redis get/ttl failed:", err);
    return res
      .status(500)
      .json({ message: "Internal error. Please try again later." });
  }

  const code = generateCode();
  const hashed = hashCode(code);

  try {
    await redisClient.set(redisKey, hashed, { EX: 300 }); // TTL = 5 phút
  } catch (err) {
    console.error("❌ Redis set failed:", err);
    return res
      .status(500)
      .json({ message: "Internal error. Please try again later." });
  }

  const { verifyEmailTemplate } = templates;
  const { subject, html } = verifyEmailTemplate({
    name: user.username || email,
    verifyLink: `${
      process.env.FRONTEND_URL
    }/verify-email?code=${code}&email=${encodeURIComponent(email)}`,
    code,
  });

  try {
    await sendEmail({ to: email, subject, html });
  } catch (err) {
    console.error("❌ Send email failed:", err);
    return res
      .status(500)
      .json({ message: "Failed to send verification email." });
  }

  return res.status(200).json({ message: "Verification code sent." });
};

export const verifyVerificationEmailCode = async (req, res) => {
  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({ message: "Email and code are required" });
  }

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  // ✅ Check if already verified FIRST
  if (user.isEmailVerified) {
    return res.status(200).json({ message: "Email already verified" }); // ✅ Status 200, not 400
  }

  const redisKey = `verify_code:${email}`;
  const redisClient = getRedisClient();

  let stored;
  try {
    stored = await redisClient.get(redisKey);
  } catch (err) {
    console.error("❌ Redis error:", err);
    return res.status(500).json({ message: "Internal error" });
  }

  if (!stored || stored !== hashCode(code)) {
    return res.status(400).json({ message: "Invalid or expired code" });
  }

  user.isEmailVerified = true;
  await user.save();
  await redisClient.del(redisKey);

  return res.status(200).json({ message: "Email verified successfully" });
};

export const sendResetPasswordCode = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  const redisKey = `reset_code:${email}`;
  const redisClient = getRedisClient();

  const existing = await redisClient.get(redisKey);
  if (existing) {
    const ttl = await redisClient.ttl(redisKey);
    return res.status(429).json({
      message: `Reset code already sent. Please wait ${ttl} seconds or check your email for the existing code.`,
      retryAfter: ttl,
      hasExistingCode: true, // Thêm flag này
      suggestion: "You can use the code that was already sent to your email.",
    });
  }

  const code = generateCode();
  const hashed = hashCode(code);

  await redisClient.set(redisKey, hashed, { EX: 300 });

  const { resetPasswordTemplate } = templates;
  const { subject, html } = resetPasswordTemplate({
    name: user.username,
    resetLink: `${
      process.env.FRONTEND_URL
    }/reset-password?code=${code}&email=${encodeURIComponent(email)}`, // ✅ Thêm email
    code,
  });

  try {
    await sendEmail({ to: email, subject, html });
    return res.status(200).json({ message: "Reset code sent" });
  } catch (err) {
    console.error("Email send error:", err);
    return res.status(500).json({ message: "Failed to send reset email" });
  }
};

export const verifyResetPasswordCode = async (req, res) => {
  const { email, code, newPassword } = req.body;
  if (!email || !code || !newPassword) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const redisKey = `reset_code:${email}`;
  const redisClient = getRedisClient();
  const stored = await redisClient.get(redisKey);

  if (!stored || stored !== hashCode(code)) {
    return res.status(400).json({ message: "Invalid or expired code" });
  }

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  user.password = await hashedPassword(newPassword);
  await user.save();
  await redisClient.del(redisKey);

  return res.status(200).json({ message: "Password reset successfully" });
};

export const checkResetCodeStatus = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  const redisKey = `reset_code:${email}`;
  const redisClient = getRedisClient();

  const existing = await redisClient.get(redisKey);
  if (existing) {
    const ttl = await redisClient.ttl(redisKey);
    return res.status(200).json({
      hasActiveCode: true,
      timeRemaining: ttl,
      message: "You have an active reset code. Check your email.",
    });
  }

  return res.status(200).json({
    hasActiveCode: false,
    message: "No active reset code found.",
  });
};
