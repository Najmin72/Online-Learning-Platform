import express from "express";
import {
  signup,
  login,
  logout,
  getCurrentUser,
  updateProfile,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import upload from "../configs/multer.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", isAuthenticated, getCurrentUser);
router.put("/update-profile", isAuthenticated, updateProfile);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Upload profile picture
router.post("/upload-profile-image", isAuthenticated, upload.single("profileImage"), (req, res) => {
  try {
    console.log("Upload profile image endpoint hit");
    console.log("File received:", req.file ? "Yes" : "No");
    
    if (!req.file) {
      console.log("No file in request");
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const imageUrl = `/uploads/thumbnails/${req.file.filename}`;
    console.log("File saved as:", req.file.filename);
    
    res.json({
      success: true,
      message: "Image uploaded successfully",
      data: {
        filename: req.file.filename,
        url: imageUrl,
        fullUrl: `http://localhost:4000${imageUrl}`,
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

export default router;