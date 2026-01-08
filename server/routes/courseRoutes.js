import express from "express";
import {
    createCourse,
    addChapter,
    addLecture,
    addPdf,
    getAllCourses,
    getCourseById,
    getCourseContent,
    enrollCourse,
    getUserEnrolledCourses,
    checkEnrollment,
    getEducatorCourses,
} from "../controllers/courseController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllCourses);
router.get("/:id", getCourseById);

// Protected routes (require authentication)
// Educator routes - create and manage courses
router.post("/create", isAuthenticated, createCourse);
router.post("/add-chapter", isAuthenticated, addChapter);
router.post("/add-lecture", isAuthenticated, addLecture);
router.post("/add-pdf", isAuthenticated, addPdf);
router.get("/educator/my-courses", isAuthenticated, getEducatorCourses);

// Student routes - enroll and view content
router.post("/enroll", isAuthenticated, enrollCourse);
router.get("/user/enrollments", isAuthenticated, getUserEnrolledCourses);
router.get("/:courseId/check-enrollment", isAuthenticated, checkEnrollment);
router.get("/:id/content", isAuthenticated, getCourseContent);

export default router;
