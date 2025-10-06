import { getRedisClient } from "../configs/redis.config.js";

/**
 * Cache service for improved performance
 */
class CacheService {
  constructor() {
    this.redis = null;
    this.defaultTTL = 300; // 5 minutes
  }

  async init() {
    try {
      this.redis = getRedisClient();
      console.log("✅ Cache service initialized");
    } catch (error) {
      console.error("❌ Cache service initialization failed:", error);
    }
  }

  /**
   * Get cached data
   */
  async get(key) {
    if (!this.redis) return null;

    try {
      const data = await this.redis.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Cache get error:", error);
      return null;
    }
  }

  /**
   * Set cache data
   */
  async set(key, data, ttl = this.defaultTTL) {
    if (!this.redis) return false;

    try {
      await this.redis.setex(key, ttl, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Cache set error:", error);
      return false;
    }
  }

  /**
   * Delete cached data
   */
  async del(key) {
    if (!this.redis) return false;

    try {
      await this.redis.del(key);
      return true;
    } catch (error) {
      console.error("Cache delete error:", error);
      return false;
    }
  }

  /**
   * Delete multiple keys by pattern
   */
  async delPattern(pattern) {
    if (!this.redis) return false;

    try {
      const keys = await this.redis.keys(pattern);
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
      return true;
    } catch (error) {
      console.error("Cache delete pattern error:", error);
      return false;
    }
  }

  /**
   * Cache quiz data
   */
  async cacheQuiz(quizId, quizData, ttl = 600) {
    // 10 minutes for quiz data
    return this.set(`quiz:${quizId}`, quizData, ttl);
  }

  /**
   * Get cached quiz
   */
  async getCachedQuiz(quizId) {
    return this.get(`quiz:${quizId}`);
  }

  /**
   * Cache user profile
   */
  async cacheUserProfile(userId, userData, ttl = 300) {
    // 5 minutes for user data
    return this.set(`user:${userId}`, userData, ttl);
  }

  /**
   * Get cached user profile
   */
  async getCachedUserProfile(userId) {
    return this.get(`user:${userId}`);
  }

  /**
   * Cache quiz list
   */
  async cacheQuizList(key, quizList, ttl = 180) {
    // 3 minutes for quiz lists
    return this.set(`quiz_list:${key}`, quizList, ttl);
  }

  /**
   * Get cached quiz list
   */
  async getCachedQuizList(key) {
    return this.get(`quiz_list:${key}`);
  }

  /**
   * Invalidate quiz-related caches
   */
  async invalidateQuizCache(quizId, userId) {
    const patterns = [
      `quiz:${quizId}`,
      `quiz_list:*`,
      `user:${userId}:quizzes:*`,
      `public_quizzes:*`,
    ];

    for (const pattern of patterns) {
      await this.delPattern(pattern);
    }
  }

  /**
   * Generate cache key for quiz list
   */
  generateQuizListKey(filters) {
    const {
      page = 1,
      limit = 10,
      sort = "createdAt",
      order = "desc",
      q = "",
      userId,
    } = filters;
    return `${userId || "public"}:${page}:${limit}:${sort}:${order}:${q}`;
  }
}

// Export singleton instance
export const cacheService = new CacheService();

/**
 * Cache middleware for express routes
 */
export const cacheMiddleware = (keyGenerator, ttl = 300) => {
  return async (req, res, next) => {
    try {
      const key =
        typeof keyGenerator === "function" ? keyGenerator(req) : keyGenerator;
      const cachedData = await cacheService.get(key);

      if (cachedData) {
        return res.json(cachedData);
      }

      // Store original res.json
      const originalJson = res.json.bind(res);

      // Override res.json to cache the response
      res.json = (data) => {
        cacheService.set(key, data, ttl);
        return originalJson(data);
      };

      next();
    } catch (error) {
      console.error("Cache middleware error:", error);
      next();
    }
  };
};
