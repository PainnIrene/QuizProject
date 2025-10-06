import { getRedisClient } from "../configs/redis.config.js";

/**
 * Rate limiting middleware using Redis
 */

/**
 * Create rate limiter middleware
 * @param {Object} options - Rate limiting options
 * @param {number} options.windowMs - Time window in milliseconds
 * @param {number} options.maxRequests - Maximum requests per window
 * @param {string} options.keyGenerator - Function to generate key for rate limiting
 */
export const createRateLimit = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    maxRequests = 100,
    keyGenerator = (req) => req.ip,
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
  } = options;

  return async (req, res, next) => {
    try {
      const redis = getRedisClient();
      if (!redis) {
        console.warn("Redis not available, skipping rate limiting");
        return next();
      }

      const key = `rate_limit:${keyGenerator(req)}`;
      const now = Date.now();
      const windowStart = now - windowMs;

      // Remove old entries and count current requests
      await redis.zremrangebyscore(key, 0, windowStart);
      const requestCount = await redis.zcard(key);

      if (requestCount >= maxRequests) {
        const ttl = await redis.ttl(key);
        const resetTime = new Date(now + ttl * 1000);

        return res.status(429).json({
          message: "Too many requests",
          retryAfter: Math.ceil(ttl),
          resetTime: resetTime.toISOString(),
          limit: maxRequests,
          remaining: 0,
        });
      }

      // Add current request
      await redis.zadd(key, now, `${now}-${Math.random()}`);
      await redis.expire(key, Math.ceil(windowMs / 1000));

      // Add rate limit headers
      const remaining = Math.max(0, maxRequests - requestCount - 1);
      res.set({
        "X-RateLimit-Limit": maxRequests,
        "X-RateLimit-Remaining": remaining,
        "X-RateLimit-Reset": new Date(now + windowMs).toISOString(),
      });

      next();
    } catch (error) {
      console.error("Rate limiting error:", error);
      // Don't block requests if rate limiting fails
      next();
    }
  };
};

/**
 * Strict rate limiter for sensitive operations
 */
export const strictRateLimit = createRateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 5,
  keyGenerator: (req) => `${req.ip}:${req.user?.userId || "anonymous"}`,
});

/**
 * Auth rate limiter
 */
export const authRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 10,
  keyGenerator: (req) => `auth:${req.ip}`,
});

/**
 * Quiz generation rate limiter
 */
export const quizGenerationRateLimit = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 5,
  keyGenerator: (req) => `quiz_gen:${req.user?.userId}`,
});

/**
 * API rate limiter
 */
export const apiRateLimit = createRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 1000,
  keyGenerator: (req) => req.ip,
});

/**
 * Socket connection rate limiter
 */
export const socketRateLimit = createRateLimit({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 30,
  keyGenerator: (req) => `socket:${req.ip}`,
});
