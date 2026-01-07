import express from "express";
import {
    getAllCourses,
    getCourseById,
    enrollCourse,
    getUserEnrolledCourses,
    checkEnrollment,
} from "../controllers/courseController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllCourses);
router.get("/:id", getCourseById);

// Protected routes (require authentication)
router.post("/enroll", isAuthenticated, enrollCourse);
router.get("/user/enrollments", isAuthenticated, getUserEnrolledCourses);
router.get("/:courseId/check-enrollment", isAuthenticated, checkEnrollment);

export default router;
