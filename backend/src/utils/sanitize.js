// Input sanitization utilities

/**
 * Escape special regex characters to prevent regex injection
 */
export const escapeRegex = (string) => {
  if (typeof string !== "string") return "";
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * Sanitize string input by trimming and removing dangerous characters
 */
export const sanitizeString = (input, maxLength = 255) => {
  if (typeof input !== "string") return "";

  return input
    .trim()
    .slice(0, maxLength)
    .replace(/[\x00-\x1F\x7F-\x9F]/g, ""); // Remove control characters
};

/**
 * Validate and sanitize integer input
 */
export const sanitizeInteger = (
  input,
  min = 0,
  max = Number.MAX_SAFE_INTEGER
) => {
  const num = parseInt(input);
  if (isNaN(num)) return min;
  return Math.max(min, Math.min(max, num));
};

/**
 * Sanitize object to prevent prototype pollution
 */
export const sanitizeObject = (obj) => {
  if (obj === null || typeof obj !== "object") return obj;

  const sanitized = {};
  for (const [key, value] of Object.entries(obj)) {
    // Skip dangerous keys
    if (["__proto__", "constructor", "prototype"].includes(key)) continue;

    if (typeof value === "string") {
      sanitized[key] = sanitizeString(value);
    } else if (typeof value === "object") {
      sanitized[key] = sanitizeObject(value);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
};

/**
 * Validate MongoDB ObjectId
 */
export const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

/**
 * General input sanitization function
 */
export const sanitizeInput = (input) => {
  if (input === null || input === undefined) return input;

  if (typeof input === "string") {
    return sanitizeString(input);
  }

  if (typeof input === "number") {
    return isNaN(input) ? 0 : input;
  }

  if (typeof input === "boolean") {
    return input;
  }

  if (Array.isArray(input)) {
    return input.map((item) => sanitizeInput(item));
  }

  if (typeof input === "object") {
    return sanitizeObject(input);
  }

  return input;
};

/**
 * Sanitize HTML to prevent XSS
 */
export const sanitizeHtml = (input) => {
  if (typeof input !== "string") return "";

  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 254;
};

/**
 * Validate username format
 */
export const isValidUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
};
