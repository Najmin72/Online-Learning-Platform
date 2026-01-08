import express from "express";
import {
  signup,
  login,
  logout,
  getCurrentUser,
  updateProfile,
} from "../controllers/authController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", isAuthenticated, getCurrentUser);
router.put("/update-profile", isAuthenticated, updateProfile);

export default router;