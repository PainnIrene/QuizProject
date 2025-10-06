import crypto from "crypto";

/**
 * Simple CSRF protection middleware
 * Generates and validates CSRF tokens
 */

const CSRF_SECRET = process.env.CSRF_SECRET || "default-csrf-secret-change-me";
const CSRF_TOKEN_LENGTH = 32;

/**
 * Generate CSRF token
 */
export const generateCSRFToken = () => {
  const timestamp = Date.now().toString();
  const randomBytes = crypto.randomBytes(16).toString("hex");
  const token = Buffer.from(`${timestamp}:${randomBytes}`).toString("base64");

  // Create HMAC signature
  const hmac = crypto.createHmac("sha256", CSRF_SECRET);
  hmac.update(token);
  const signature = hmac.digest("hex");

  return `${token}.${signature}`;
};

/**
 * Verify CSRF token
 */
export const verifyCSRFToken = (token) => {
  if (!token || typeof token !== "string") return false;

  const [tokenPart, signature] = token.split(".");
  if (!tokenPart || !signature) return false;

  // Verify signature
  const hmac = crypto.createHmac("sha256", CSRF_SECRET);
  hmac.update(tokenPart);
  const expectedSignature = hmac.digest("hex");

  if (signature !== expectedSignature) return false;

  try {
    // Decode and check timestamp
    const decoded = Buffer.from(tokenPart, "base64").toString();
    const [timestamp] = decoded.split(":");
    const tokenAge = Date.now() - parseInt(timestamp);

    // Token expires after 1 hour
    return tokenAge < 60 * 60 * 1000;
  } catch (error) {
    return false;
  }
};

/**
 * Middleware to provide CSRF token
 */
export const provideCSRFToken = (req, res, next) => {
  req.csrfToken = generateCSRFToken();
  next();
};

/**
 * Middleware to validate CSRF token
 */
export const validateCSRFToken = (req, res, next) => {
  // Skip CSRF for GET, HEAD, OPTIONS
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  // Get token from header or body
  const token =
    req.headers["x-csrf-token"] || req.body._csrf || req.query._csrf;

  if (!verifyCSRFToken(token)) {
    return res.status(403).json({
      message: "Invalid or missing CSRF token",
      code: "CSRF_TOKEN_INVALID",
    });
  }

  next();
};

/**
 * Route to get CSRF token
 */
export const getCSRFToken = (req, res) => {
  const token = generateCSRFToken();
  res.json({ csrfToken: token });
};

