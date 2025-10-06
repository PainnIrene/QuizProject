import { sanitizeInput } from "../utils/sanitize.js";

/**
 * Middleware to sanitize request body, params, and query
 */
export const sanitizeInputs = (req, res, next) => {
  try {
    // Sanitize request body
    if (req.body && typeof req.body === "object") {
      req.body = sanitizeObject(req.body);
    }

    // Sanitize query parameters
    if (req.query && typeof req.query === "object") {
      req.query = sanitizeObject(req.query);
    }

    // Sanitize route parameters
    if (req.params && typeof req.params === "object") {
      req.params = sanitizeObject(req.params);
    }

    next();
  } catch (error) {
    console.error("Sanitization error:", error);
    return res.status(400).json({ message: "Invalid input data" });
  }
};

/**
 * Recursively sanitize object properties
 */
function sanitizeObject(obj) {
  if (obj === null || obj === undefined) return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) =>
      typeof item === "object" ? sanitizeObject(item) : sanitizeInput(item)
    );
  }

  if (typeof obj === "object") {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === "object" && value !== null) {
        sanitized[key] = sanitizeObject(value);
      } else {
        sanitized[key] = sanitizeInput(value);
      }
    }
    return sanitized;
  }

  return sanitizeInput(obj);
}

/**
 * Middleware specifically for quiz answers validation
 */
export const validateQuizAnswers = (req, res, next) => {
  const { answers } = req.body;

  if (!Array.isArray(answers)) {
    return res.status(400).json({ message: "Answers must be an array" });
  }

  // Validate each answer is a valid number (0-3 for multiple choice)
  const validAnswers = answers.every(
    (answer) =>
      typeof answer === "number" &&
      Number.isInteger(answer) &&
      answer >= 0 &&
      answer <= 3
  );

  if (!validAnswers) {
    return res.status(400).json({
      message: "Invalid answer format. Answers must be integers between 0-3",
    });
  }

  next();
};

/**
 * Middleware for room code validation
 */
export const validateRoomCode = (req, res, next) => {
  const roomCode = req.body.roomCode || req.params.roomCode;

  if (!roomCode) {
    return res.status(400).json({ message: "Room code is required" });
  }

  // Room code should be exactly 6 characters, alphanumeric
  const roomCodeRegex = /^[A-Z0-9]{6}$/;
  if (!roomCodeRegex.test(roomCode)) {
    return res.status(400).json({
      message: "Invalid room code format. Must be 6 alphanumeric characters",
    });
  }

  next();
};
