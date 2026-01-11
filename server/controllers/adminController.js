import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Transaction from "../models/Transaction.js";
import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";

// Get Dashboard Statistics
export const getDashboardStats = async (req, res) => {
  try {
    // Count users by role
    const totalStudents = await User.countDocuments({ role: "student" });
    const totalEducators = await User.countDocuments({ role: "educator" });
    const activeStudents = await User.countDocuments({ role: "student", isActive: true });
    const activeEducators = await User.countDocuments({ role: "educator", isActive: true });
    const deactivatedUsers = await User.countDocuments({ isActive: false });

    // Count courses
    const totalCourses = await Course.countDocuments();
    const activeCourses = await Course.countDocuments({ isActive: true });
    const deactivatedCourses = await Course.countDocuments({ isActive: false });

    // Count enrollments
    const totalEnrollments = await Enrollment.countDocuments();

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentEnrollments = await Enrollment.countDocuments({
      enrolledAt: { $gte: thirtyDaysAgo },
    });

    // Calculate revenue from enrollments (no admin profit - educator gets all)
    const revenueData = await Enrollment.aggregate([
      {
        $lookup: {
          from: "courses",
          localField: "course",
          foreignField: "_id",
          as: "courseData",
        },
      },
      { $unwind: "$courseData" },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$courseData.coursePrice" },
          count: { $sum: 1 },
        },
      },
    ]);

    console.log("Revenue Data from aggregation:", revenueData);
    const totalRevenue = revenueData[0]?.totalRevenue || 0;
    console.log("Total Revenue:", totalRevenue);

    // Calculate recent revenue (last 30 days)
    const recentRevenueData = await Enrollment.aggregate([
      {
        $match: {
          enrolledAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $lookup: {
          from: "courses",
          localField: "course",
          foreignField: "_id",
          as: "courseData",
        },
      },
      { $unwind: "$courseData" },
      {
        $group: {
          _id: null,
          total: { $sum: "$courseData.coursePrice" },
        },
      },
    ]);

    const recentRevenue = recentRevenueData[0]?.total || 0;
    console.log("Recent Revenue:", recentRevenue);

    // Top performing courses
    const topCourses = await Course.find({ isActive: true })
      .sort({ enrolledStudents: -1 })
      .limit(5)
      .populate("instructor", "name email")
      .select("courseTitle enrolledStudents coursePrice");

    // Revenue by educator
    const educatorRevenue = await Enrollment.aggregate([
      {
        $lookup: {
          from: "courses",
          localField: "course",
          foreignField: "_id",
          as: "courseData",
        },
      },
      { $unwind: "$courseData" },
      {
        $group: {
          _id: "$courseData.instructor",
          totalRevenue: { $sum: "$courseData.coursePrice" },
          enrollmentCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "educator",
        },
      },
      { $unwind: "$educator" },
      {
        $project: {
          educatorId: "$_id",
          educatorName: "$educator.name",
          educatorEmail: "$educator.email",
          totalRevenue: 1,
          enrollmentCount: 1,
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      data: {
        users: {
          totalStudents,
          totalEducators,
          activeStudents,
          activeEducators,
          deactivatedUsers,
        },
        courses: {
          totalCourses,
          activeCourses,
          deactivatedCourses,
        },
        enrollments: {
          total: totalEnrollments,
          recent: recentEnrollments,
        },
        revenue: {
          totalRevenue,
          educatorEarnings: totalRevenue, // Same as total (no admin cut)
          recentRevenue,
        },
        topCourses,
        topEducators: educatorRevenue,
      },
    });
  } catch (error) {
    console.error("Error getting dashboard stats:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching dashboard statistics",
      error: error.message,
    });
  }
};

// Get All Users with filtering
export const getAllUsers = async (req, res) => {
  try {
    const { role, isActive, search, page = 1, limit = 10 } = req.query;

    const query = {};

    if (role && role !== "all") {
      query.role = role;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Error getting users:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching users",
      error: error.message,
    });
  }
};

// Toggle User Account Status (Activate/Deactivate)
export const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent deactivating admin accounts
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot deactivate admin accounts",
      });
    }

    user.isActive = !user.isActive;

    if (!user.isActive) {
      user.deactivatedAt = new Date();
      user.deactivatedBy = req.userId;
      user.deactivationReason = reason || "No reason provided";
    } else {
      user.deactivatedAt = null;
      user.deactivatedBy = null;
      user.deactivationReason = "";
    }

    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? "activated" : "deactivated"} successfully`,
      data: user,
    });
  } catch (error) {
    console.error("Error toggling user status:", error);
    res.status(500).json({
      success: false,
      message: "Error updating user status",
      error: error.message,
    });
  }
};

// Get All Courses with filtering
export const getAllCourses = async (req, res) => {
  try {
    const { isActive, search, page = 1, limit = 10 } = req.query;

    const query = {};

    if (isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    if (search) {
      query.$or = [
        { courseTitle: { $regex: search, $options: "i" } },
        { courseDescription: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const courses = await Course.find(query)
      .populate("instructor", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Course.countDocuments(query);

    res.json({
      success: true,
      data: {
        courses,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Error getting courses:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching courses",
      error: error.message,
    });
  }
};

// Toggle Course Status (Activate/Deactivate)
export const toggleCourseStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { reason } = req.body;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    course.isActive = !course.isActive;

    if (!course.isActive) {
      course.deactivatedAt = new Date();
      course.deactivatedBy = req.userId;
      course.deactivationReason = reason || "No reason provided";
    } else {
      course.deactivatedAt = null;
      course.deactivatedBy = null;
      course.deactivationReason = "";
    }

    await course.save();

    res.json({
      success: true,
      message: `Course ${course.isActive ? "activated" : "deactivated"} successfully`,
      data: course,
    });
  } catch (error) {
    console.error("Error toggling course status:", error);
    res.status(500).json({
      success: false,
      message: "Error updating course status",
      error: error.message,
    });
  }
};

// Get Income Report
export const getIncomeReport = async (req, res) => {
  try {
    const { startDate, endDate, groupBy = "month" } = req.query;

    const matchQuery = {};

    if (startDate || endDate) {
      matchQuery.enrolledAt = {};
      if (startDate) matchQuery.enrolledAt.$gte = new Date(startDate);
      if (endDate) matchQuery.enrolledAt.$lte = new Date(endDate);
    }

    // Group by time period
    let groupByFormat;
    switch (groupBy) {
      case "day":
        groupByFormat = { $dateToString: { format: "%Y-%m-%d", date: "$enrolledAt" } };
        break;
      case "month":
        groupByFormat = { $dateToString: { format: "%Y-%m", date: "$enrolledAt" } };
        break;
      case "year":
        groupByFormat = { $dateToString: { format: "%Y", date: "$enrolledAt" } };
        break;
      default:
        groupByFormat = { $dateToString: { format: "%Y-%m", date: "$enrolledAt" } };
    }

    // Revenue by period (from enrollments)
    const incomeByPeriod = await Enrollment.aggregate([
      { $match: matchQuery },
      {
        $lookup: {
          from: "courses",
          localField: "course",
          foreignField: "_id",
          as: "courseData",
        },
      },
      { $unwind: "$courseData" },
      {
        $group: {
          _id: groupByFormat,
          totalRevenue: { $sum: "$courseData.coursePrice" },
          enrollmentCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Income by educator
    const incomeByEducator = await Enrollment.aggregate([
      { $match: matchQuery },
      {
        $lookup: {
          from: "courses",
          localField: "course",
          foreignField: "_id",
          as: "courseData",
        },
      },
      { $unwind: "$courseData" },
      {
        $group: {
          _id: "$courseData.instructor",
          totalEarnings: { $sum: "$courseData.coursePrice" },
          enrollmentCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "educator",
        },
      },
      { $unwind: "$educator" },
      {
        $project: {
          educatorId: "$_id",
          educatorName: "$educator.name",
          educatorEmail: "$educator.email",
          totalEarnings: 1,
          enrollmentCount: 1,
        },
      },
      { $sort: { totalEarnings: -1 } },
    ]);

    // Income by course
    const incomeByCourse = await Enrollment.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$course",
          enrollmentCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "courses",
          localField: "_id",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: "$course" },
      {
        $project: {
          courseId: "$_id",
          courseTitle: "$course.courseTitle",
          coursePrice: "$course.coursePrice",
          enrollmentCount: 1,
          totalRevenue: { $multiply: ["$enrollmentCount", "$course.coursePrice"] },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: 10 },
    ]);

    // Overall totals
    const overallStats = await Enrollment.aggregate([
      { $match: matchQuery },
      {
        $lookup: {
          from: "courses",
          localField: "course",
          foreignField: "_id",
          as: "courseData",
        },
      },
      { $unwind: "$courseData" },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$courseData.coursePrice" },
          totalEnrollments: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        overallStats: overallStats[0] || {
          totalRevenue: 0,
          totalEnrollments: 0,
        },
        incomeByPeriod,
        incomeByEducator,
        incomeByCourse,
      },
    });
  } catch (error) {
    console.error("Error getting income report:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching income report",
      error: error.message,
    });
  }
};

// Get Site Activity
export const getSiteActivity = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // New user registrations
    const newUsers = await User.countDocuments({
      createdAt: { $gte: startDate },
    });

    const newUsersByDay = await User.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // New course enrollments
    const newEnrollments = await Enrollment.countDocuments({
      enrolledAt: { $gte: startDate },
    });

    const enrollmentsByDay = await Enrollment.aggregate([
      { $match: { enrolledAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$enrolledAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // New courses created
    const newCourses = await Course.countDocuments({
      createdAt: { $gte: startDate },
    });

    // Quiz attempts
    const quizAttempts = await QuizAttempt.countDocuments({
      createdAt: { $gte: startDate },
    });

    // Active users (users who enrolled in courses or took quizzes)
    const activeUserIds = await Enrollment.distinct("student", {
      enrolledAt: { $gte: startDate },
    });

    const quizTakers = await QuizAttempt.distinct("student", {
      createdAt: { $gte: startDate },
    });

    const uniqueActiveUsers = new Set([...activeUserIds, ...quizTakers]);

    res.json({
      success: true,
      data: {
        summary: {
          newUsers,
          newEnrollments,
          newCourses,
          quizAttempts,
          activeUsers: uniqueActiveUsers.size,
        },
        charts: {
          newUsersByDay,
          enrollmentsByDay,
        },
      },
    });
  } catch (error) {
    console.error("Error getting site activity:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching site activity",
      error: error.message,
    });
  }
};

// Delete User (Permanent)
export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent deleting admin accounts
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot delete admin accounts",
      });
    }

    // If educator, delete their courses
    if (user.role === "educator") {
      await Course.deleteMany({ instructor: userId });
    }

    // Delete enrollments
    await Enrollment.deleteMany({ student: userId });

    // Delete quiz attempts
    await QuizAttempt.deleteMany({ student: userId });

    // Delete user
    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting user",
      error: error.message,
    });
  }
};

// Delete Course (Permanent)
export const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Delete associated enrollments
    await Enrollment.deleteMany({ course: courseId });

    // Delete associated quizzes
    await Quiz.deleteMany({ course: courseId });

    // Delete course
    await Course.findByIdAndDelete(courseId);

    res.json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting course:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting course",
      error: error.message,
    });
  }
};
