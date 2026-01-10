import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

// Create a new quiz (Educator only)
export const createQuiz = async (req, res) => {
    try {
        const userId = req.userId;
        const userRole = req.userRole;

        // Check if user is an educator
        if (userRole !== "educator") {
            return res.status(403).json({
                success: false,
                message: "Only educators can create quizzes",
            });
        }

        const { quizTitle, quizDescription, courseId, duration, passingScore, questions } = req.body;

        // Verify course exists and belongs to educator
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
                message: "You can only create quizzes for your own courses",
            });
        }

        // Create new quiz
        const quiz = new Quiz({
            quizTitle,
            quizDescription,
            course: courseId,
            instructor: userId,
            duration,
            passingScore: passingScore || 60,
            questions,
        });

        await quiz.save();

        res.status(201).json({
            success: true,
            message: "Quiz created successfully",
            data: quiz,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get all quizzes for a course
export const getCourseQuizzes = async (req, res) => {
    try {
        const { courseId } = req.params;

        const quizzes = await Quiz.find({ course: courseId, isActive: true })
            .select("-questions.options.isCorrect") // Hide correct answers
            .populate("instructor", "name email");

        res.json({
            success: true,
            data: quizzes,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get quiz by ID (for students - without correct answers)
export const getQuizById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const quiz = await Quiz.findById(id).populate("course", "courseTitle");

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        // Check if user is enrolled in the course
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: quiz.course._id,
        });

        if (!enrollment && quiz.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You must be enrolled in this course to view the quiz",
            });
        }

        // If student, hide correct answers
        if (quiz.instructor.toString() !== userId) {
            const quizData = quiz.toObject();
            quizData.questions = quizData.questions.map((q) => ({
                ...q,
                options: q.options.map((opt) => ({
                    optionText: opt.optionText,
                })),
            }));
            return res.json({ success: true, data: quizData });
        }

        // If instructor, return full quiz
        res.json({
            success: true,
            data: quiz,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Submit quiz attempt (Student only)
export const submitQuizAttempt = async (req, res) => {
    try {
        const userId = req.userId;
        const { quizId, answers, timeTaken } = req.body;

        const quiz = await Quiz.findById(quizId);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        // Check if user is enrolled
        const enrollment = await Enrollment.findOne({
            student: userId,
            course: quiz.course,
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You must be enrolled in this course to take the quiz",
            });
        }

        // Calculate score
        let totalPoints = 0;
        let earnedPoints = 0;
        const processedAnswers = [];

        quiz.questions.forEach((question, index) => {
            totalPoints += question.points;
            const studentAnswer = answers.find((ans) => ans.questionId === question._id.toString());

            if (studentAnswer) {
                const selectedOption = question.options[studentAnswer.selectedOption];
                const isCorrect = selectedOption ? selectedOption.isCorrect : false;
                const pointsEarned = isCorrect ? question.points : 0;

                earnedPoints += pointsEarned;

                processedAnswers.push({
                    questionId: question._id,
                    selectedOption: studentAnswer.selectedOption,
                    isCorrect,
                    pointsEarned,
                });
            } else {
                processedAnswers.push({
                    questionId: question._id,
                    selectedOption: -1,
                    isCorrect: false,
                    pointsEarned: 0,
                });
            }
        });

        const percentage = (earnedPoints / totalPoints) * 100;
        const passed = percentage >= quiz.passingScore;

        // Create quiz attempt
        const attempt = new QuizAttempt({
            quiz: quizId,
            student: userId,
            course: quiz.course,
            answers: processedAnswers,
            score: earnedPoints,
            totalPoints,
            percentage,
            passed,
            submittedAt: Date.now(),
            timeTaken,
        });

        await attempt.save();

        res.json({
            success: true,
            message: `Quiz submitted successfully. You ${passed ? "passed" : "failed"} with ${percentage.toFixed(1)}%`,
            data: {
                attemptId: attempt._id,
                score: earnedPoints,
                totalPoints,
                percentage,
                passed,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get quiz attempt results
export const getQuizAttempt = async (req, res) => {
    try {
        const { attemptId } = req.params;
        const userId = req.userId;

        const attempt = await QuizAttempt.findById(attemptId)
            .populate("quiz")
            .populate("course", "courseTitle")
            .populate("student", "name email");

        if (!attempt) {
            return res.status(404).json({
                success: false,
                message: "Quiz attempt not found",
            });
        }

        // Check if user is the student or the instructor
        if (
            attempt.student._id.toString() !== userId &&
            attempt.quiz.instructor.toString() !== userId
        ) {
            return res.status(403).json({
                success: false,
                message: "You don't have permission to view this attempt",
            });
        }

        res.json({
            success: true,
            data: attempt,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get student's attempts for a quiz
export const getStudentQuizAttempts = async (req, res) => {
    try {
        const { quizId } = req.params;
        const userId = req.userId;

        const attempts = await QuizAttempt.find({
            quiz: quizId,
            student: userId,
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            data: attempts,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get all attempts for a quiz (Educator only)
export const getQuizAttempts = async (req, res) => {
    try {
        const { quizId } = req.params;
        const userId = req.userId;

        const quiz = await Quiz.findById(quizId);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        // Check if user is the instructor
        if (quiz.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You don't have permission to view these attempts",
            });
        }

        const attempts = await QuizAttempt.find({ quiz: quizId })
            .populate("student", "name email")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: attempts,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update quiz (Educator only)
export const updateQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;
        const { quizTitle, quizDescription, duration, passingScore, questions, isActive } = req.body;

        const quiz = await Quiz.findById(id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        // Check if user is the instructor
        if (quiz.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You can only update your own quizzes",
            });
        }

        // Update fields
        if (quizTitle) quiz.quizTitle = quizTitle;
        if (quizDescription) quiz.quizDescription = quizDescription;
        if (duration) quiz.duration = duration;
        if (passingScore !== undefined) quiz.passingScore = passingScore;
        if (questions) quiz.questions = questions;
        if (isActive !== undefined) quiz.isActive = isActive;

        await quiz.save();

        res.json({
            success: true,
            message: "Quiz updated successfully",
            data: quiz,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete quiz (Educator only)
export const deleteQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        const quiz = await Quiz.findById(id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found",
            });
        }

        // Check if user is the instructor
        if (quiz.instructor.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You can only delete your own quizzes",
            });
        }

        await Quiz.findByIdAndDelete(id);

        res.json({
            success: true,
            message: "Quiz deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get educator's quizzes
export const getEducatorQuizzes = async (req, res) => {
    try {
        const userId = req.userId;

        const quizzes = await Quiz.find({ instructor: userId })
            .populate("course", "courseTitle")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: quizzes,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
