import { getRedisClient } from "../configs/redis.config.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../utils/jwt.js";
import { storeRefreshToken } from "../utils/redis.js";
import { randomUUID } from "crypto";
import { setAuthCookies } from "../utils/cookie.js";

const MAX_SESSION_LIFETIME_MS = process.env.MAX_SESSION_LIFETIME_MS;
console.log("MAX_SESSION_LIFETIME_MS", MAX_SESSION_LIFETIME_MS);

export const authenticateUser = async (req, res, next) => {
  const accessToken = req.cookies.accessToken;
  const refreshToken = req.cookies.refreshToken;

  const redis = getRedisClient();

  if (accessToken) {
    try {
      const decoded = verifyAccessToken(accessToken);
      req.user = decoded;
      // console.log("Access Token Decoded", decoded);
      req.token = { jti: decoded.jti };
      return next();
    } catch (err) {
      console.log("Access token expired:", err.message);
    }
  }

  if (!refreshToken) {
    return res.status(401).json({ message: "No tokens provided" });
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const { userId, jti } = decoded;
    const redisKey = `refresh:${userId}:${jti}`;
    const tokenDataRaw = await redis.get(redisKey);

    if (!tokenDataRaw) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const tokenData = JSON.parse(tokenDataRaw);
    const sessionStart = new Date(tokenData.session_start);
    const now = new Date();

    // Check absolute session lifetime
    const sessionAge = now - sessionStart;
    const maxLifetime =
      parseInt(MAX_SESSION_LIFETIME_MS) || 7 * 24 * 60 * 60 * 1000; // Default 7 days

    console.log(
      `[Auth] Session age: ${sessionAge}ms, Max: ${maxLifetime}ms, Expired: ${
        sessionAge > maxLifetime
      }`
    );

    if (sessionAge > maxLifetime) {
      await redis.del(redisKey); // Cleanup
      console.log(`[Auth] Session expired for user ${userId}, cleaning up`);
      return res
        .status(401)
        .json({ message: "Session expired. Please log in again." });
    }

    // Rotate refresh token
    const newTokenId = randomUUID();
    const newAccessToken = generateAccessToken({ userId }, newTokenId);
    const newRefreshToken = generateRefreshToken({ userId }, newTokenId);

    // Clean old token
    await redis.del(redisKey);

    // Save new token (with same session_start)
    await storeRefreshToken(
      userId,
      newTokenId,
      newRefreshToken,
      req.ip || req.connection.remoteAddress,
      req.headers["user-agent"],
      tokenData.session_start // preserve original session_start
    );
    req.token = { jti: newTokenId };
    console.log("Req Token", req.token);
    // Set new cookies (Step 5)
    setAuthCookies(res, newAccessToken, newRefreshToken);

    req.user = { userId };
    console.log(`[Auth] Token refreshed successfully for user ${userId}`);
    return next();
  } catch (err) {
    console.error("Refresh token error:", err.message);
    return res
      .status(401)
      .json({ message: "Invalid or expired refresh token" });
  }
};
