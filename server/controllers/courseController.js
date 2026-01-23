import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import User from "../models/User.js";

// Create a new course (Educator only)
export const createCourse = async (req, res) => {
    try {
        const userId = req.userId;
        const userRole = req.userRole;

        // Check if user is an educator
        if (userRole !== "educator") {
            return res.status(403).json({
                success: false,
                message: "Only educators can create courses",
            });
        }

        const {
            courseTitle,
            courseDescription,
            coursePrice,
            discount,
            courseThumbnail,
        } = req.body;

        // Create new course
        const course = new Course({
            courseTitle,
            courseDescription,
            coursePrice,
            discount: discount || 0,
            courseThumbnail,
            instructor: userId,
            courseContent: [],
            coursePdfs: [],
        });

        await course.save();

        res.status(201).json({
            success: true,
            message: "Course created successfully",
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Add chapter to course
export const addChapter = async (req, res) => {
    try {
        const { courseId, chapterTitle } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is the instructor
        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can add chapters",
            });
        }

        course.courseContent.push({
            chapterTitle,
            chapterContent: [],
        });

        await course.save();

        res.json({
            success: true,
            message: "Chapter added successfully",
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Add lecture to chapter
export const addLecture = async (req, res) => {
    try {
        const {
            courseId,
            chapterIndex,
            lectureTitle,
            lectureUrl,
            lectureDuration,
            lecturePreviewFree,
        } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is the instructor
        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can add lectures",
            });
        }

        if (!course.courseContent[chapterIndex]) {
            return res.status(404).json({
                success: false,
                message: "Chapter not found",
            });
        }

        course.courseContent[chapterIndex].chapterContent.push({
            lectureTitle,
            lectureUrl,
            lectureDuration: lectureDuration || 0,
            lecturePreviewFree: lecturePreviewFree || false,
        });

        await course.save();

        // Update total lectures for all enrollments
        const totalLectures = course.courseContent.reduce(
            (total, chapter) => total + chapter.chapterContent.length,
            0
        );

        await Enrollment.updateMany(
            { course: courseId },
            { "progress.totalLectures": totalLectures }
        );

        res.json({
            success: true,
            message: "Lecture added successfully",
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Add PDF to course
export const addPdf = async (req, res) => {
    try {
        const { courseId, pdfTitle, pdfUrl } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is the instructor
        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can add PDFs",
            });
        }

        course.coursePdfs.push({
            pdfTitle,
            pdfUrl,
        });

        await course.save();

        res.json({
            success: true,
            message: "PDF added successfully",
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update PDF
export const updatePdf = async (req, res) => {
    try {
        const { courseId, pdfIndex, pdfTitle, pdfUrl } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }

        if (course.instructor.toString() !== userId) {
            return res.status(403).json({ success: false, message: "Only the course instructor can update PDFs" });
        }

        if (!course.coursePdfs[pdfIndex]) {
            return res.status(404).json({ success: false, message: "PDF not found" });
        }

        course.coursePdfs[pdfIndex] = {
            pdfTitle,
            pdfUrl,
            uploadedAt: Date.now(),
        };

        await course.save();

        res.json({ success: true, message: "PDF updated successfully", data: course });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete PDF
export const deletePdf = async (req, res) => {
    try {
        const { courseId, pdfIndex } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }

        if (course.instructor.toString() !== userId) {
            return res.status(403).json({ success: false, message: "Only the course instructor can delete PDFs" });
        }

        if (!course.coursePdfs[pdfIndex]) {
            return res.status(404).json({ success: false, message: "PDF not found" });
        }

        course.coursePdfs.splice(pdfIndex, 1);
        await course.save();

        res.json({ success: true, message: "PDF deleted successfully", data: course });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get all courses (public - limited info)
export const getAllCourses = async (req, res) => {
    try {
        console.log("📚 Fetching all active courses from database...");
        // Only fetch courses that are active (not deactivated by admin)
        const courses = await Course.find({ isActive: true })
            .populate("instructor", "name email imageUrl");
            // Note: We include courseContent for display but individual lecture URLs 
            // will be hidden in getCourseById for non-enrolled users

        console.log(`✅ Found ${courses.length} active courses`);
        
        res.json({
            success: true,
            data: courses,
        });
    } catch (error) {
        console.error("❌ Error fetching courses:", error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get single course by ID (public - limited info)
export const getCourseById = async (req, res) => {
    try {
        const { id } = req.params;
        const course = await Course.findById(id)
            .populate("instructor", "name email imageUrl");

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if course is active
        if (!course.isActive) {
            return res.status(403).json({
                success: false,
                message: "This course is currently unavailable",
            });
        }

        // Return full structure but hide URLs for non-preview lectures
        const publicCourse = {
            _id: course._id,
            courseTitle: course.courseTitle,
            courseDescription: course.courseDescription,
            coursePrice: course.coursePrice,
            discount: course.discount,
            courseThumbnail: course.courseThumbnail,
            instructor: course.instructor,
            enrolledStudents: course.enrolledStudents,
            courseRatings: course.courseRatings,
            createdAt: course.createdAt,
            updatedAt: course.updatedAt,
            coursePdfs: course.coursePdfs,
            courseContent: course.courseContent.map(chapter => ({
                chapterTitle: chapter.chapterTitle,
                chapterContent: chapter.chapterContent.map(lecture => ({
                    lectureTitle: lecture.lectureTitle,
                    lectureDuration: lecture.lectureDuration,
                    lecturePreviewFree: lecture.lecturePreviewFree,
                    // Only include URL if it's a free preview
                    lectureUrl: lecture.lecturePreviewFree ? lecture.lectureUrl : null,
                })),
            })),
        };

        res.json({
            success: true,
            data: publicCourse,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get full course content (only for enrolled students or instructor)
export const getCourseContent = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const course = await Course.findById(id)
            .populate("instructor", "name email imageUrl");

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is instructor
        if (course.instructor._id.toString() === userId) {
            return res.json({
                success: true,
                data: course,
            });
        }

        // Check if student is enrolled
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: id,
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You must enroll in this course to access the content",
            });
        }

        res.json({
            success: true,
            data: course,
            progress: enrollment.progress,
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
        const { courseId, transactionId } = req.body;
        const userId = req.userId;

        // Validate transaction ID
        if (!transactionId || transactionId.trim() === '') {
            return res.status(400).json({
                success: false,
                message: "Transaction ID is required",
            });
        }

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

        // Calculate total lectures
        const totalLectures = course.courseContent.reduce(
            (total, chapter) => total + chapter.chapterContent.length,
            0
        );

        // Create enrollment with transaction ID
        const enrollment = new Enrollment({
            student: userId,
            course: courseId,
            transactionId: transactionId.trim(),
            paymentStatus: "pending",
            progress: {
                completedLectures: [],
                lecturesCompleted: 0,
                totalLectures,
                progressPercentage: 0,
            },
        });

        await enrollment.save();

        // Add student to course's enrolledStudents array
        course.enrolledStudents.push(userId);
        await course.save();

        res.json({
            success: true,
            message: "Payment submitted successfully. Your enrollment will be verified within 24 hours.",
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
            enrollment: enrollment || null,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get courses created by educator
export const getEducatorCourses = async (req, res) => {
    try {
        const userId = req.userId;

        const courses = await Course.find({ instructor: userId })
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

// Update chapter title
export const updateChapter = async (req, res) => {
    try {
        const { courseId, chapterIndex, chapterTitle } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is the instructor
        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can update chapters",
            });
        }

        if (!course.courseContent[chapterIndex]) {
            return res.status(404).json({
                success: false,
                message: "Chapter not found",
            });
        }

        course.courseContent[chapterIndex].chapterTitle = chapterTitle;
        await course.save();

        res.json({
            success: true,
            message: "Chapter updated successfully",
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete chapter
export const deleteChapter = async (req, res) => {
    try {
        const { courseId, chapterIndex } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is the instructor
        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can delete chapters",
            });
        }

        if (!course.courseContent[chapterIndex]) {
            return res.status(404).json({
                success: false,
                message: "Chapter not found",
            });
        }

        course.courseContent.splice(chapterIndex, 1);
        await course.save();

        // Update total lectures for all enrollments
        const totalLectures = course.courseContent.reduce(
            (total, chapter) => total + chapter.chapterContent.length,
            0
        );

        await Enrollment.updateMany(
            { course: courseId },
            { "progress.totalLectures": totalLectures }
        );

        res.json({
            success: true,
            message: "Chapter deleted successfully",
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update lecture
export const updateLecture = async (req, res) => {
    try {
        const {
            courseId,
            chapterIndex,
            lectureIndex,
            lectureTitle,
            lectureUrl,
            lectureDuration,
            lecturePreviewFree,
        } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is the instructor
        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can update lectures",
            });
        }

        if (!course.courseContent[chapterIndex]) {
            return res.status(404).json({
                success: false,
                message: "Chapter not found",
            });
        }

        if (!course.courseContent[chapterIndex].chapterContent[lectureIndex]) {
            return res.status(404).json({
                success: false,
                message: "Lecture not found",
            });
        }

        course.courseContent[chapterIndex].chapterContent[lectureIndex] = {
            lectureTitle,
            lectureUrl,
            lectureDuration: lectureDuration || 0,
            lecturePreviewFree: lecturePreviewFree || false,
        };

        await course.save();

        res.json({
            success: true,
            message: "Lecture updated successfully",
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete lecture
export const deleteLecture = async (req, res) => {
    try {
        const { courseId, chapterIndex, lectureIndex } = req.body;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is the instructor
        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can delete lectures",
            });
        }

        if (!course.courseContent[chapterIndex]) {
            return res.status(404).json({
                success: false,
                message: "Chapter not found",
            });
        }

        if (!course.courseContent[chapterIndex].chapterContent[lectureIndex]) {
            return res.status(404).json({
                success: false,
                message: "Lecture not found",
            });
        }

        course.courseContent[chapterIndex].chapterContent.splice(lectureIndex, 1);
        await course.save();

        // Update total lectures for all enrollments
        const totalLectures = course.courseContent.reduce(
            (total, chapter) => total + chapter.chapterContent.length,
            0
        );

        await Enrollment.updateMany(
            { course: courseId },
            { "progress.totalLectures": totalLectures }
        );

        res.json({
            success: true,
            message: "Lecture deleted successfully",
            data: course,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Add or Update Course Rating (Enrolled students only)
export const addOrUpdateRating = async (req, res) => {
    try {
        const { courseId, rating, comment } = req.body;
        const userId = req.userId;

        // Validate rating
        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5",
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Check if user is enrolled in the course
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: courseId,
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You must be enrolled in this course to rate it",
            });
        }

        // Check if user has already rated
        const existingRatingIndex = course.courseRatings.findIndex(
            (r) => r.userId.toString() === userId
        );

        if (existingRatingIndex !== -1) {
            // Update existing rating
            course.courseRatings[existingRatingIndex] = {
                userId,
                rating,
                comment: comment || "",
            };
        } else {
            // Add new rating
            course.courseRatings.push({
                userId,
                rating,
                comment: comment || "",
            });
        }

        await course.save();

        // Populate the updated course with user details for ratings
        const updatedCourse = await Course.findById(courseId)
            .populate("instructor", "name email imageUrl")
            .populate("courseRatings.userId", "name imageUrl");

        res.json({
            success: true,
            message: existingRatingIndex !== -1 ? "Rating updated successfully" : "Rating added successfully",
            data: updatedCourse,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get user's rating for a course
export const getUserRating = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.userId;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        const userRating = course.courseRatings.find(
            (r) => r.userId.toString() === userId
        );

        res.json({
            success: true,
            data: userRating || null,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
