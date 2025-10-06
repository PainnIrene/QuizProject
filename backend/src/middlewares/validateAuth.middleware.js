// src/middlewares/validateAuth.js
import {
  isValidEmail,
  isValidUsername,
  isValidPassword,
} from "../utils/validators.js";

// Middleware validate đăng ký
export const validateRegisterInput = (req, res, next) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (!isValidUsername(username)) {
    return res
      .status(400)
      .json({ message: "Invalid username (3-20 chars, a-z, 0-9, _)" });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  if (!isValidPassword(password)) {
    return res.status(400).json({
      message:
        "Password must be at least 8 characters, include 1 uppercase, 1 number and 1 special character",
    });
  }

  next();
};

// Middleware validate đăng nhập
export const validateLoginInput = (req, res, next) => {
  const { email, password } = req.body;

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  if (!isValidPassword(password)) {
    return res.status(400).json({ message: "Invalid password format" });
  }

  next();
};
