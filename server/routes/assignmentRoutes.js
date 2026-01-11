import express from "express";
import {
    createAssignment,
    getCourseAssignments,
    getAssignmentById,
    submitAssignment,
    gradeAssignment,
    updateAssignment,
    deleteAssignment,
    getEducatorAssignments,
} from "../controllers/assignmentController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Educator routes - create and manage assignments
router.post("/create", isAuthenticated, createAssignment);
router.put("/:assignmentId", isAuthenticated, updateAssignment);
router.delete("/:assignmentId", isAuthenticated, deleteAssignment);
router.post("/:assignmentId/submissions/:submissionId/grade", isAuthenticated, gradeAssignment);
router.get("/educator/course/:courseId", isAuthenticated, getEducatorAssignments);

// Student routes - view and submit assignments
router.get("/course/:courseId", isAuthenticated, getCourseAssignments);
router.get("/:assignmentId", isAuthenticated, getAssignmentById);
router.get("/:assignmentId/my-submission", isAuthenticated, getAssignmentById);
router.post("/:assignmentId/submit", isAuthenticated, submitAssignment);

export default router;
