import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

// Create a new assignment (Educator only)
export const createAssignment = async (req, res) => {
    try {
        const userId = req.userId;
        const userRole = req.userRole;
        const { courseId, assignmentTitle, assignmentQuestion, dueDate, maxScore } = req.body;

        // Check if user is an educator
        if (userRole !== "educator") {
            return res.status(403).json({
                success: false,
                message: "Only educators can create assignments",
            });
        }

        // Verify that the course exists and belongs to the educator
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
                message: "You can only create assignments for your own courses",
            });
        }

        // Create the assignment
        const assignment = new Assignment({
            course: courseId,
            assignmentTitle,
            assignmentQuestion,
            dueDate,
            maxScore: maxScore || 100,
            createdBy: userId,
        });

        await assignment.save();

        res.status(201).json({
            success: true,
            message: "Assignment created successfully",
            data: assignment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get all assignments for a course
export const getCourseAssignments = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.userId;

        // Verify course exists
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Get assignments
        const assignments = await Assignment.find({ course: courseId })
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        // If user is student, filter out submission details of other students
        if (req.userRole === "student") {
            const filteredAssignments = assignments.map((assignment) => {
                const assignmentObj = assignment.toObject();
                // Find only the current student's submission
                assignmentObj.mySubmission = assignmentObj.submissions.find(
                    (sub) => sub.student.toString() === userId
                );
                // Remove all submissions for students
                delete assignmentObj.submissions;
                return assignmentObj;
            });

            return res.json({
                success: true,
                data: filteredAssignments,
            });
        }

        // For educators, return all data
        res.json({
            success: true,
            data: assignments,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get single assignment details
export const getAssignmentById = async (req, res) => {
    try {
        const { assignmentId } = req.params;
        const userId = req.userId;

        const assignment = await Assignment.findById(assignmentId)
            .populate("createdBy", "name email")
            .populate("submissions.student", "name email imageUrl");

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found",
            });
        }

        // If user is student, only show their own submission
        if (req.userRole === "student") {
            const assignmentObj = assignment.toObject();
            assignmentObj.mySubmission = assignmentObj.submissions.find(
                (sub) => sub.student._id.toString() === userId
            );
            delete assignmentObj.submissions;

            return res.json({
                success: true,
                data: assignmentObj,
            });
        }

        // For educators, return all data
        res.json({
            success: true,
            data: assignment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Submit assignment (Student only)
export const submitAssignment = async (req, res) => {
    try {
        const userId = req.userId;
        const userRole = req.userRole;
        const { assignmentId } = req.params;
        const { submissionLink } = req.body;

        // Check if user is a student
        if (userRole !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can submit assignments",
            });
        }

        // Find the assignment
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found",
            });
        }

        // Check if student is enrolled in the course
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: assignment.course,
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You must be enrolled in this course to submit assignments",
            });
        }

        // Check if already submitted
        const existingSubmission = assignment.submissions.find(
            (sub) => sub.student.toString() === userId
        );

        if (existingSubmission) {
            // Update existing submission
            existingSubmission.submissionLink = submissionLink;
            existingSubmission.submittedAt = Date.now();
            existingSubmission.status = "submitted";
        } else {
            // Add new submission
            assignment.submissions.push({
                student: userId,
                submissionLink,
                status: "submitted",
            });
        }

        await assignment.save();

        res.json({
            success: true,
            message: existingSubmission
                ? "Assignment resubmitted successfully"
                : "Assignment submitted successfully",
            data: assignment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Grade assignment submission (Educator only)
export const gradeAssignment = async (req, res) => {
    try {
        const userId = req.userId;
        const userRole = req.userRole;
        const { assignmentId, submissionId } = req.params;
        const { scoreObtained, feedback } = req.body;

        // Check if user is an educator
        if (userRole !== "educator") {
            return res.status(403).json({
                success: false,
                message: "Only educators can grade assignments",
            });
        }

        // Find the assignment
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found",
            });
        }

        // Verify the educator is the course instructor
        const course = await Course.findById(assignment.course);
        if (course.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You can only grade assignments for your own courses",
            });
        }

        // Find the submission
        const submission = assignment.submissions.id(submissionId);

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Submission not found",
            });
        }

        // Update score and feedback
        submission.scoreObtained = scoreObtained;
        submission.feedback = feedback || "";
        submission.status = "graded";
        submission.gradedAt = Date.now();

        await assignment.save();

        res.json({
            success: true,
            message: "Assignment graded successfully",
            data: assignment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update assignment (Educator only)
export const updateAssignment = async (req, res) => {
    try {
        const userId = req.userId;
        const userRole = req.userRole;
        const { assignmentId } = req.params;
        const { assignmentTitle, assignmentQuestion, dueDate, maxScore } = req.body;

        // Check if user is an educator
        if (userRole !== "educator") {
            return res.status(403).json({
                success: false,
                message: "Only educators can update assignments",
            });
        }

        // Find the assignment
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found",
            });
        }

        // Verify the educator is the creator
        if (assignment.createdBy.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own assignments",
            });
        }

        // Update fields
        if (assignmentTitle) assignment.assignmentTitle = assignmentTitle;
        if (assignmentQuestion) assignment.assignmentQuestion = assignmentQuestion;
        if (dueDate) assignment.dueDate = dueDate;
        if (maxScore !== undefined) assignment.maxScore = maxScore;

        await assignment.save();

        res.json({
            success: true,
            message: "Assignment updated successfully",
            data: assignment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete assignment (Educator only)
export const deleteAssignment = async (req, res) => {
    try {
        const userId = req.userId;
        const userRole = req.userRole;
        const { assignmentId } = req.params;

        // Check if user is an educator
        if (userRole !== "educator") {
            return res.status(403).json({
                success: false,
                message: "Only educators can delete assignments",
            });
        }

        // Find the assignment
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found",
            });
        }

        // Verify the educator is the creator
        if (assignment.createdBy.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own assignments",
            });
        }

        await Assignment.findByIdAndDelete(assignmentId);

        res.json({
            success: true,
            message: "Assignment deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get educator's course assignments with submission stats
export const getEducatorAssignments = async (req, res) => {
    try {
        const userId = req.userId;
        const { courseId } = req.params;

        // Verify course belongs to educator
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
                message: "Access denied",
            });
        }

        // Get all assignments with populated data
        const assignments = await Assignment.find({ course: courseId })
            .populate("submissions.student", "name email imageUrl")
            .sort({ createdAt: -1 });

        // Add stats to each assignment
        const assignmentsWithStats = assignments.map((assignment) => {
            const assignmentObj = assignment.toObject();
            assignmentObj.stats = {
                totalSubmissions: assignment.submissions.length,
                gradedSubmissions: assignment.submissions.filter((s) => s.status === "graded").length,
                pendingGrading: assignment.submissions.filter((s) => s.status === "submitted").length,
                totalEnrolled: course.enrolledStudents.length,
            };
            return assignmentObj;
        });

        res.json({
            success: true,
            data: assignmentsWithStats,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
