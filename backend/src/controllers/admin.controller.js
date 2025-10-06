import User from "../models/User.js";
import QuizSet from "../models/QuizSet.js";
import QuizSubmission from "../models/QuizSubmission.js";
import {
  UserActivity,
  QuizAnalytics,
  GameSession,
  SystemAnalytics,
} from "../models/Analytics.js";
import { isAdmin, isModerator } from "../utils/permissions.js";

/**
 * Admin Dashboard Controllers
 */

// Get dashboard overview
export const getDashboardOverview = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: "Admin access required" });
    }

    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get basic counts
    const [
      totalUsers,
      totalQuizzes,
      totalSubmissions,
      newUsers30Days,
      newQuizzes30Days,
      activeUsers7Days,
    ] = await Promise.all([
      User.countDocuments(),
      QuizSet.countDocuments(),
      QuizSubmission.countDocuments(),
      User.countDocuments({ created_at: { $gte: last30Days } }),
      QuizSet.countDocuments({ createdAt: { $gte: last30Days } }),
      UserActivity.distinct("userId", {
        timestamp: { $gte: last7Days },
        activityType: { $in: ["login", "quiz_play", "game_join"] },
      }).then((users) => users.length),
    ]);

    // Get popular quizzes
    const popularQuizzes = await QuizSet.find({ isPublic: true })
      .sort({ playCount: -1 })
      .limit(5)
      .populate("creator", "username")
      .lean();

    // Get recent activities
    const recentActivities = await UserActivity.find()
      .sort({ timestamp: -1 })
      .limit(20)
      .populate("userId", "username")
      .lean();

    // Get system health metrics
    const systemHealth = {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      timestamp: new Date(),
    };

    res.json({
      overview: {
        totalUsers,
        totalQuizzes,
        totalSubmissions,
        newUsers30Days,
        newQuizzes30Days,
        activeUsers7Days,
      },
      popularQuizzes,
      recentActivities,
      systemHealth,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    res.status(500).json({ message: "Failed to load dashboard" });
  }
};

// Get user management data
export const getUserManagement = async (req, res) => {
  try {
    if (!isAdmin(req.user) && !isModerator(req.user)) {
      return res
        .status(403)
        .json({ message: "Admin or moderator access required" });
    }

    const {
      page = 1,
      limit = 20,
      search = "",
      sort = "created_at",
      order = "desc",
    } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build filter
    const filter = {};
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    // Get users with stats
    const users = await User.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: "quizsets",
          localField: "_id",
          foreignField: "creator",
          as: "quizzes",
        },
      },
      {
        $lookup: {
          from: "quizsubmissions",
          localField: "_id",
          foreignField: "user_id",
          as: "submissions",
        },
      },
      {
        $addFields: {
          quizCount: { $size: "$quizzes" },
          submissionCount: { $size: "$submissions" },
          averageScore: { $avg: "$submissions.score" },
        },
      },
      { $sort: { [sort]: order === "asc" ? 1 : -1 } },
      { $skip: skip },
      { $limit: parseInt(limit) },
      {
        $project: {
          password: 0,
          quizzes: 0,
          submissions: 0,
        },
      },
    ]);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("User management error:", error);
    res.status(500).json({ message: "Failed to load user data" });
  }
};

// Update user status (ban/unban, verify email, etc.)
export const updateUserStatus = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: "Admin access required" });
    }

    const { userId } = req.params;
    const { action, reason } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    switch (action) {
      case "ban":
        user.isBanned = true;
        user.banReason = reason;
        user.bannedAt = new Date();
        user.bannedBy = req.user.userId;
        break;

      case "unban":
        user.isBanned = false;
        user.banReason = null;
        user.bannedAt = null;
        user.bannedBy = null;
        break;

      case "verify_email":
        user.isEmailVerified = true;
        break;

      case "unverify_email":
        user.isEmailVerified = false;
        break;

      case "make_moderator":
        user.role = "moderator";
        break;

      case "remove_moderator":
        user.role = "user";
        break;

      default:
        return res.status(400).json({ message: "Invalid action" });
    }

    await user.save();

    // Log admin action
    await new UserActivity({
      userId: req.user.userId,
      activityType: "admin_action",
      metadata: {
        action,
        targetUserId: userId,
        reason,
      },
    }).save();

    res.json({ message: "User status updated successfully", user });
  } catch (error) {
    console.error("Update user status error:", error);
    res.status(500).json({ message: "Failed to update user status" });
  }
};

// Get quiz management data
export const getQuizManagement = async (req, res) => {
  try {
    if (!isAdmin(req.user) && !isModerator(req.user)) {
      return res
        .status(403)
        .json({ message: "Admin or moderator access required" });
    }

    const { page = 1, limit = 20, search = "", status = "all" } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build filter
    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (status !== "all") {
      switch (status) {
        case "public":
          filter.isPublic = true;
          break;
        case "private":
          filter.isPublic = false;
          break;
        case "flagged":
          filter.isFlagged = true;
          break;
      }
    }

    const quizzes = await QuizSet.find(filter)
      .populate("creator", "username email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await QuizSet.countDocuments(filter);

    res.json({
      quizzes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Quiz management error:", error);
    res.status(500).json({ message: "Failed to load quiz data" });
  }
};

// Get analytics data
export const getAnalytics = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: "Admin access required" });
    }

    const { period = "30days", type = "overview" } = req.query;

    let startDate;
    switch (period) {
      case "7days":
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "30days":
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "90days":
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    let analyticsData;

    switch (type) {
      case "users":
        analyticsData = await getUserAnalytics(startDate);
        break;
      case "quizzes":
        analyticsData = await getQuizAnalyticsData(startDate);
        break;
      case "games":
        analyticsData = await getGameAnalytics(startDate);
        break;
      default:
        analyticsData = await getOverviewAnalytics(startDate);
    }

    res.json(analyticsData);
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ message: "Failed to load analytics" });
  }
};

// Helper functions for analytics
async function getUserAnalytics(startDate) {
  const userStats = await User.aggregate([
    {
      $facet: {
        registrations: [
          { $match: { created_at: { $gte: startDate } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$created_at" },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        totalUsers: [{ $count: "count" }],
        verifiedUsers: [
          { $match: { isEmailVerified: true } },
          { $count: "count" },
        ],
      },
    },
  ]);

  return {
    registrations: userStats[0].registrations,
    totalUsers: userStats[0].totalUsers[0]?.count || 0,
    verifiedUsers: userStats[0].verifiedUsers[0]?.count || 0,
  };
}

async function getQuizAnalyticsData(startDate) {
  const quizStats = await QuizSet.aggregate([
    {
      $facet: {
        createdQuizzes: [
          { $match: { createdAt: { $gte: startDate } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        popularQuizzes: [
          { $match: { isPublic: true } },
          { $sort: { playCount: -1 } },
          { $limit: 10 },
          { $project: { title: 1, playCount: 1, creator: 1 } },
        ],
      },
    },
  ]);

  return quizStats[0];
}

async function getGameAnalytics(startDate) {
  const gameStats = await GameSession.aggregate([
    {
      $match: { createdAt: { $gte: startDate } },
    },
    {
      $facet: {
        dailySessions: [
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
              },
              count: { $sum: 1 },
              totalParticipants: { $sum: { $size: "$participants" } },
            },
          },
          { $sort: { _id: 1 } },
        ],
        averageSessionDuration: [
          {
            $group: { _id: null, avgDuration: { $avg: "$gameStats.duration" } },
          },
        ],
      },
    },
  ]);

  return gameStats[0];
}

async function getOverviewAnalytics(startDate) {
  const [userAnalytics, quizAnalytics, gameAnalytics] = await Promise.all([
    getUserAnalytics(startDate),
    getQuizAnalyticsData(startDate),
    getGameAnalytics(startDate),
  ]);

  return {
    users: userAnalytics,
    quizzes: quizAnalytics,
    games: gameAnalytics,
  };
}
