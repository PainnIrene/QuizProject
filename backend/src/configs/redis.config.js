import { createClient } from "redis";

let redisClient;

export const connectRedis = async (connectionString) => {
  try {
    redisClient = createClient({ url: connectionString });

    redisClient.on("error", (err) => {
      console.error("Redis error:", err.message);
    });

    await redisClient.connect();
    console.log("✅ Redis connected");
  } catch (err) {
    console.error("❌ Redis connection failed:", err.message);
    process.exit(1);
  }
};

export const getRedisClient = () => {
  if (!redisClient) throw new Error("Redis client not initialized");
  return redisClient;
};
