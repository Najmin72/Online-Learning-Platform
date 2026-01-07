import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import User from "../models/User.js";

// Get all courses
export const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find()
            .populate("instructor", "name email imageUrl")
            .populate("enrolledStudents", "name email");

        res.json({
            success: true,
            data: courses,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get single course by ID
export const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;
        const course = await Course.findById(id)
            .populate("instructor", "name email imageUrl")
            .populate("enrolledStudents", "name email");

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        res.json({
            success: true,
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Enroll student in a course
export const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        const userId = req.userId;

        // Check if course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
            student: userId,
            course: courseId,
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: "Already enrolled in this course",
            });
        }

        // Create enrollment
        const enrollment = new Enrollment({
            student: userId,
            course: courseId,
            progress: {
                lecturesCompleted: 0,
                totalLectures: course.courseContent.reduce(
                    (total, chapter) => total + chapter.chapterContent.length,
                    0
                ),
            },
        });

        await enrollment.save();

        // Add student to course's enrolledStudents array
        course.enrolledStudents.push(userId);
        await course.save();

        res.json({
            success: true,
            message: "Successfully enrolled in course",
            data: enrollment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get user's enrolled courses
export const getUserEnrolledCourses = async (req, res) => {
    try {
        const userId = req.userId;

        const enrollments = await Enrollment.find({ student: userId })
            .populate({
                path: "course",
                populate: {
                    path: "instructor",
                    select: "name email imageUrl",
                },
            });

        res.json({
            success: true,
            data: enrollments,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Check if student is enrolled in a course
export const checkEnrollment = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.userId;

        const enrollment = await Enrollment.findOne({
            student: userId,
            course: courseId,
        });

        res.json({
            success: true,
            isEnrolled: !!enrollment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
