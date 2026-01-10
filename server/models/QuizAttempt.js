import mongoose from "mongoose";

const quizAttemptSchema = new mongoose.Schema(
    {
        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true,
        },
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        answers: [
            {
                questionId: mongoose.Schema.Types.ObjectId,
                selectedOption: Number, // index of selected option
                isCorrect: Boolean,
                pointsEarned: Number,
            },
        ],
        score: {
            type: Number,
            default: 0,
        },
        totalPoints: {
            type: Number,
            required: true,
        },
        percentage: {
            type: Number,
            default: 0,
        },
        passed: {
            type: Boolean,
            default: false,
        },
        startedAt: {
            type: Date,
            default: Date.now,
        },
        submittedAt: {
            type: Date,
        },
        timeTaken: {
            type: Number, // in minutes
        },
    },
    { timestamps: true }
);

// Index to track attempts
quizAttemptSchema.index({ student: 1, quiz: 1 });

const QuizAttempt = mongoose.model("QuizAttempt", quizAttemptSchema);
export default QuizAttempt;
