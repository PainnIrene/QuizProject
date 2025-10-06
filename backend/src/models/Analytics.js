import mongoose from "mongoose";

// User Activity Schema
const UserActivitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  activityType: {
    type: String,
    enum: [
      "login",
      "logout",
      "quiz_create",
      "quiz_play",
      "quiz_complete",
      "game_host",
      "game_join",
      "profile_update",
      "email_verify",
    ],
    required: true,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed, // Flexible data for different activity types
    default: {},
  },
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Quiz Analytics Schema
const QuizAnalyticsSchema = new mongoose.Schema({
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "QuizSet",
    required: true,
    index: true,
  },
  creatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  metrics: {
    totalPlays: { type: Number, default: 0 },
    uniquePlayers: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    averageCompletionTime: { type: Number, default: 0 }, // in seconds
    completionRate: { type: Number, default: 0 }, // percentage
    difficultyRating: { type: Number, default: 0 }, // calculated based on average scores
  },
  dailyStats: [
    {
      date: { type: Date, required: true },
      plays: { type: Number, default: 0 },
      uniquePlayers: { type: Number, default: 0 },
      averageScore: { type: Number, default: 0 },
    },
  ],
  questionStats: [
    {
      questionIndex: { type: Number, required: true },
      correctAnswers: { type: Number, default: 0 },
      totalAnswers: { type: Number, default: 0 },
      averageTimeSpent: { type: Number, default: 0 }, // in seconds
    },
  ],
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
});

// Game Session Analytics
const GameSessionSchema = new mongoose.Schema({
  roomCode: {
    type: String,
    required: true,
    index: true,
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "QuizSet",
  },
  participants: [
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      username: String,
      joinedAt: Date,
      leftAt: Date,
      finalScore: Number,
      questionsAnswered: Number,
    },
  ],
  gameStats: {
    startTime: Date,
    endTime: Date,
    duration: Number, // in seconds
    totalQuestions: Number,
    averageResponseTime: Number,
    completionRate: Number,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// System Analytics Schema
const SystemAnalyticsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true,
    index: true,
  },
  metrics: {
    dailyActiveUsers: { type: Number, default: 0 },
    newRegistrations: { type: Number, default: 0 },
    totalQuizzesCreated: { type: Number, default: 0 },
    totalQuizzesPlayed: { type: Number, default: 0 },
    totalGameSessions: { type: Number, default: 0 },
    averageSessionDuration: { type: Number, default: 0 },
    peakConcurrentUsers: { type: Number, default: 0 },
  },
  hourlyBreakdown: [
    {
      hour: { type: Number, min: 0, max: 23 },
      activeUsers: { type: Number, default: 0 },
      quizzesPlayed: { type: Number, default: 0 },
      gameSessions: { type: Number, default: 0 },
    },
  ],
});

// Add indexes for better performance
UserActivitySchema.index({ userId: 1, timestamp: -1 });
UserActivitySchema.index({ activityType: 1, timestamp: -1 });

QuizAnalyticsSchema.index({ quizId: 1 });
QuizAnalyticsSchema.index({ creatorId: 1, lastUpdated: -1 });
QuizAnalyticsSchema.index({ "metrics.totalPlays": -1 });

GameSessionSchema.index({ hostId: 1, createdAt: -1 });
GameSessionSchema.index({ "gameStats.startTime": -1 });

SystemAnalyticsSchema.index({ date: -1 });

// Export models
export const UserActivity = mongoose.model("UserActivity", UserActivitySchema);
export const QuizAnalytics = mongoose.model(
  "QuizAnalytics",
  QuizAnalyticsSchema
);
export const GameSession = mongoose.model("GameSession", GameSessionSchema);
export const SystemAnalytics = mongoose.model(
  "SystemAnalytics",
  SystemAnalyticsSchema
);
