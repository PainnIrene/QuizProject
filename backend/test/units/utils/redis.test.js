import { storeRefreshToken } from "../../../src/utils/redis.js";
import {
  connectRedis,
  getRedisClient,
} from "../../../src/configs/redis.config.js";

describe("storeRefreshToken", () => {
  const userId = "test-user-id";
  const tokenId = "test-token-id";
  const refreshToken = "test-refresh-token";
  const ip = "127.0.0.1";
  const userAgent = "jest-agent";

  let redis;

  beforeAll(async () => {
    await connectRedis(process.env.REDIS_URL || "redis://localhost:6379");
    redis = getRedisClient();
    console.log("✅ Redis connected for test");
  });

  afterAll(async () => {
    await redis.quit();
    console.log("👋 Redis connection closed after test");
  });

  afterEach(async () => {
    const key = `refresh:${userId}:${tokenId}`;
    await redis.del(key);
  });

  test("should store refresh token with correct structure", async () => {
    await storeRefreshToken(userId, tokenId, refreshToken, ip, userAgent);

    const key = `refresh:${userId}:${tokenId}`;
    const result = await redis.get(key);
    expect(result).not.toBeNull();

    const parsed = JSON.parse(result);
    expect(parsed.refreshToken).toBe(refreshToken);
    expect(parsed.ip).toBe(ip);
    expect(parsed.ua).toBe(userAgent);
    expect(parsed.issued_at).toBeDefined();
    expect(parsed.session_start).toBeDefined();
  });
});
