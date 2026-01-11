import express from "express";
import {
  getDashboardStats,
  getAllUsers,
  toggleUserStatus,
  getAllCourses,
  toggleCourseStatus,
  getIncomeReport,
  getSiteActivity,
  deleteUser,
  deleteCourse,
} from "../controllers/adminController.js";
import { isAuthenticated, isAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

// All routes require authentication and admin role
router.use(isAuthenticated, isAdmin);

// Dashboard
router.get("/dashboard/stats", getDashboardStats);
router.get("/activity", getSiteActivity);

// Users Management
router.get("/users", getAllUsers);
router.patch("/users/:userId/toggle-status", toggleUserStatus);
router.delete("/users/:userId", deleteUser);

// Courses Management
router.get("/courses", getAllCourses);
router.patch("/courses/:courseId/toggle-status", toggleCourseStatus);
router.delete("/courses/:courseId", deleteCourse);

// Income Reports
router.get("/income", getIncomeReport);

export default router;
