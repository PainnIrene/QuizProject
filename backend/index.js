import express from "express";
import "./src/configs/env.js";
import { createServer } from "http";
import { Server } from "socket.io";
import connectDB from "./src/configs/mongo.config.js";
import { connectRedis } from "./src/configs/redis.config.js";
import cors from "cors";
import authRoutes from "./src/routes/auth.route.js";
import userRoutes from "./src/routes/user.route.js";
import quizRoutes from "./src/routes/quiz.route.js";
import quizSubmissionRoutes from "./src/routes/quizSubmission.route.js";
import cookieParser from "cookie-parser";
import { setupSocketServer } from "./src/socket/index.js";

const PORT = process.env.PORT || 3001;
const MONGO_URL = process.env.MONGO_URL;
const REDIS_URL = process.env.REDIS_URL;

const app = express();
const httpServer = createServer(app);
// Get allowed origins from environment
const getAllowedOrigins = () => {
  const origins = process.env.ALLOWED_ORIGINS;
  if (!origins) {
    console.warn("⚠️ ALLOWED_ORIGINS not set, defaulting to localhost");
    return ["http://localhost:3000"];
  }
  return origins.split(",").map((origin) => origin.trim());
};

const allowedOrigins = getAllowedOrigins();

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
  path: "/socket.io/",
  transports: ["websocket", "polling"],
  pingTimeout: 60000,
  pingInterval: 25000,
  allowEIO3: true,
  connectTimeout: 45000,
  maxHttpBufferSize: 1e8,
});

app.use(cookieParser());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" })); // Add JSON size limit

app.get("/", (req, res) => {
  res.send("Hello World");
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/user", userRoutes);
app.use("/api/submissions", quizSubmissionRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error("🚨 Global error:", err);

  if (err.name === "SyntaxError" && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON format" });
  }

  if (err.name === "PayloadTooLargeError") {
    return res.status(413).json({ message: "Request payload too large" });
  }

  res.status(500).json({
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});
// Initialize game handler with io instance
setupSocketServer(io);

// Process-level error handlers
process.on("uncaughtException", (error) => {
  console.error("🚨 Uncaught Exception:", error);
  console.error("Stack:", error.stack);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("🚨 Unhandled Rejection at:", promise, "reason:", reason);
  // Don't exit immediately, let the app gracefully handle this
});

// Graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`\n🔄 Received ${signal}. Starting graceful shutdown...`);

  httpServer.close((err) => {
    if (err) {
      console.error("❌ Error during server shutdown:", err);
      process.exit(1);
    }

    console.log("✅ Server closed successfully");
    process.exit(0);
  });

  // Force close after 30 seconds
  setTimeout(() => {
    console.error("⚠️ Forcing shutdown after timeout");
    process.exit(1);
  }, 30000);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Start server
const startServer = async () => {
  try {
    await connectRedis(REDIS_URL); // Wait for Redis to connect
    await connectDB(MONGO_URL); // Wait for Mongo to connect

    httpServer.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌍 Allowed origins:`, allowedOrigins);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
