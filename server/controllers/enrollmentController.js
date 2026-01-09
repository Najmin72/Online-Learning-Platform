import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

// Mark lecture as complete
export const markLectureComplete = async (req, res) => {
    try {
        const { courseId, chapterIndex, lectureIndex } = req.body;
        const userId = req.userId;

        // Find enrollment
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: courseId,
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "You are not enrolled in this course",
            });
        }

        // Check if lecture is already completed
        const alreadyCompleted = enrollment.progress.completedLectures.some(
            (lecture) =>
                lecture.chapterIndex === chapterIndex &&
                lecture.lectureIndex === lectureIndex
        );

        if (alreadyCompleted) {
            return res.status(400).json({
                success: false,
                message: "Lecture already marked as complete",
            });
        }

        // Add to completed lectures
        enrollment.progress.completedLectures.push({
            chapterIndex,
            lectureIndex,
            completedAt: new Date(),
        });

        // Update progress count
        enrollment.progress.lecturesCompleted =
            enrollment.progress.completedLectures.length;

        // Calculate progress percentage
        if (enrollment.progress.totalLectures > 0) {
            enrollment.progress.progressPercentage = Math.round(
                (enrollment.progress.lecturesCompleted /
                    enrollment.progress.totalLectures) *
                    100
            );
        }

        await enrollment.save();

        res.json({
            success: true,
            message: "Lecture marked as complete",
            data: enrollment.progress,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Mark lecture as incomplete
export const markLectureIncomplete = async (req, res) => {
    try {
        const { courseId, chapterIndex, lectureIndex } = req.body;
        const userId = req.userId;

        // Find enrollment
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: courseId,
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "You are not enrolled in this course",
            });
        }

        // Remove from completed lectures
        enrollment.progress.completedLectures =
            enrollment.progress.completedLectures.filter(
                (lecture) =>
                    !(
                        lecture.chapterIndex === chapterIndex &&
                        lecture.lectureIndex === lectureIndex
                    )
            );

        // Update progress count
        enrollment.progress.lecturesCompleted =
            enrollment.progress.completedLectures.length;

        // Calculate progress percentage
        if (enrollment.progress.totalLectures > 0) {
            enrollment.progress.progressPercentage = Math.round(
                (enrollment.progress.lecturesCompleted /
                    enrollment.progress.totalLectures) *
                    100
            );
        }

        await enrollment.save();

        res.json({
            success: true,
            message: "Lecture marked as incomplete",
            data: enrollment.progress,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get student progress for a course
export const getCourseProgress = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.userId;

        const enrollment = await Enrollment.findOne({
            student: userId,
            course: courseId,
        }).populate("course", "courseTitle");

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "You are not enrolled in this course",
            });
        }

        res.json({
            success: true,
            data: enrollment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get all students enrolled in a course (for educator)
export const getCourseStudents = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.userId;

        // Check if user is the instructor
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "Only the course instructor can view student list",
            });
        }

        // Get all enrollments for this course
        const enrollments = await Enrollment.find({ course: courseId })
            .populate("student", "name email imageUrl")
            .populate("course", "courseTitle")
            .sort({ enrolledAt: -1 });

        // Transform data to include courseTitle at the top level for easier access
        const formattedEnrollments = enrollments.map(enrollment => ({
            _id: enrollment._id,
            student: enrollment.student,
            courseTitle: enrollment.course?.courseTitle || "Unknown Course",
            enrolledAt: enrollment.enrolledAt,
            progress: enrollment.progress,
        }));

        res.json({
            success: true,
            data: formattedEnrollments,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
