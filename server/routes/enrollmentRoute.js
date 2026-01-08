import express from "express";
import {
    markLectureComplete,
    markLectureIncomplete,
    getCourseProgress,
    getCourseStudents,
} from "../controllers/enrollmentController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

// All routes require authentication
router.post("/mark-complete", isAuthenticated, markLectureComplete);
router.post("/mark-incomplete", isAuthenticated, markLectureIncomplete);
router.get("/progress/:courseId", isAuthenticated, getCourseProgress);
router.get("/students/:courseId", isAuthenticated, getCourseStudents);

export default router;
