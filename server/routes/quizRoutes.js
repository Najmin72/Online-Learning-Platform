import express from "express";
import {
    createQuiz,
    getCourseQuizzes,
    getQuizById,
    submitQuizAttempt,
    getQuizAttempt,
    getStudentQuizAttempts,
    getQuizAttempts,
    updateQuiz,
    deleteQuiz,
    getEducatorQuizzes,
} from "../controllers/quizController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Protected routes (require authentication)
// Educator routes
router.post("/create", isAuthenticated, createQuiz);
router.put("/:id", isAuthenticated, updateQuiz);
router.delete("/:id", isAuthenticated, deleteQuiz);
router.get("/educator/my-quizzes", isAuthenticated, getEducatorQuizzes);
router.get("/:quizId/attempts", isAuthenticated, getQuizAttempts);

// Student routes
router.post("/submit", isAuthenticated, submitQuizAttempt);
router.get("/attempt/:attemptId", isAuthenticated, getQuizAttempt);
router.get("/:quizId/my-attempts", isAuthenticated, getStudentQuizAttempts);

// Common routes
router.get("/course/:courseId", isAuthenticated, getCourseQuizzes);
router.get("/:id", isAuthenticated, getQuizById);

export default router;
