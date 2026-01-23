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
    updateChapter,
    deleteChapter,
    updateLecture,
    deleteLecture,
    updatePdf,
    deletePdf,
    addOrUpdateRating,
    getUserRating,
} from "../controllers/courseController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { uploadThumbnail, uploadVideo, uploadPDF } from "../configs/multer.js";

const router = express.Router();

// Debug route to test if routes are working
router.get("/test", (req, res) => {
    res.json({ message: "Course routes are working!" });
});

// Public routes
router.get("/", getAllCourses);
router.get("/:id", getCourseById);

// Protected routes (require authentication)
// Upload thumbnail
router.post("/upload-thumbnail", isAuthenticated, uploadThumbnail.single("thumbnail"), (req, res) => {
    try {
        console.log("Upload thumbnail endpoint hit");
        console.log("File received:", req.file ? "Yes" : "No");
        
        if (!req.file) {
            console.log("No file in request");
            return res.status(400).json({
                success: false,
                message: "No file uploaded",
            });
        }

        const thumbnailUrl = `/uploads/thumbnails/${req.file.filename}`;
        console.log("File saved as:", req.file.filename);
        
        res.json({
            success: true,
            message: "Thumbnail uploaded successfully",
            data: {
                filename: req.file.filename,
                url: thumbnailUrl,
                fullUrl: `${process.env.BASE_URL || 'http://localhost:4000'}${thumbnailUrl}`,
            },
        });
    } catch (error) {
        console.error("Upload error:", error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// Upload video
router.post("/upload-video", isAuthenticated, uploadVideo.single("video"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No video file uploaded",
            });
        }

        const videoUrl = `/uploads/videos/${req.file.filename}`;
        
        res.json({
            success: true,
            message: "Video uploaded successfully",
            data: {
                filename: req.file.filename,
                url: videoUrl,
                fullUrl: `${process.env.BASE_URL || 'http://localhost:4000'}${videoUrl}`,
            },
        });
    } catch (error) {
        console.error("Video upload error:", error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// Upload PDF
router.post("/upload-pdf", isAuthenticated, uploadPDF.single("pdf"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No PDF file uploaded",
            });
        }

        const pdfUrl = `/uploads/pdfs/${req.file.filename}`;
        
        res.json({
            success: true,
            message: "PDF uploaded successfully",
            data: {
                filename: req.file.filename,
                url: pdfUrl,
                fullUrl: `${process.env.BASE_URL || 'http://localhost:4000'}${pdfUrl}`,
            },
        });
    } catch (error) {
        console.error("PDF upload error:", error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

// Educator routes - create and manage courses
router.post("/create", isAuthenticated, createCourse);
router.post("/add-chapter", isAuthenticated, addChapter);
router.post("/add-lecture", isAuthenticated, addLecture);
router.post("/add-pdf", isAuthenticated, addPdf);
router.put("/update-pdf", isAuthenticated, updatePdf);
router.delete("/delete-pdf", isAuthenticated, deletePdf);
router.put("/update-chapter", isAuthenticated, updateChapter);
router.delete("/delete-chapter", isAuthenticated, deleteChapter);
router.put("/update-lecture", isAuthenticated, updateLecture);
router.delete("/delete-lecture", isAuthenticated, deleteLecture);
router.get("/educator/my-courses", isAuthenticated, getEducatorCourses);

// Student routes - enroll and view content
router.post("/enroll", isAuthenticated, enrollCourse);
router.get("/user/enrollments", isAuthenticated, getUserEnrolledCourses);
router.get("/:courseId/check-enrollment", isAuthenticated, checkEnrollment);
router.get("/:id/content", isAuthenticated, getCourseContent);

// Rating routes
router.post("/rate", isAuthenticated, addOrUpdateRating);
router.get("/:courseId/user-rating", isAuthenticated, getUserRating);

export default router;
