import { getRedisClient } from "../configs/redis.config.js";

export const storeRefreshToken = async (
  userId,
  tokenId,
  refreshToken,
  ip,
  userAgent,
  sessionStart = null,
  ttlInSeconds = process.env.REDIS_REFRESH_TOKEN_EXPIRES_IN_S
) => {
  const redis = getRedisClient();
  const key = `refresh:${userId}:${tokenId}`;
  const now = new Date().toISOString();
  const value = JSON.stringify({
    refreshToken,
    issued_at: now,
    session_start: sessionStart || now,
    ip,
    ua: userAgent,
  });

  await redis.set(key, value, { EX: ttlInSeconds });
};
