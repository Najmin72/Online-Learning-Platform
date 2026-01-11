import jwt from "jsonwebtoken";

// Check if user is authenticated
export const isAuthenticated = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login to access this resource",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Check if user is educator
export const isEducator = (req, res, next) => {
  if (req.userRole !== "educator") {
    return res.status(403).json({
      success: false,
      message: "Only educators can access this resource",
    });
  }
  next();
};

// Check if user is student
export const isStudent = (req, res, next) => {
  if (req.userRole !== "student") {
    return res.status(403).json({
      success: false,
      message: "Only students can access this resource",
    });
  }
  next();
};

// Check if user is admin
export const isAdmin = (req, res, next) => {
  if (req.userRole !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Only admins can access this resource",
    });
  }
  next();
};

// Check if user account is active
export const isAccountActive = async (req, res, next) => {
  try {
    const User = (await import("../models/User.js")).default;
    const user = await User.findById(req.userId);
    
    if (!user || !user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact admin.",
      });
    }
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error checking account status",
    });
  }
};