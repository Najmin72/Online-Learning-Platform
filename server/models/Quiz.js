import mongoose from "mongoose";

const quizSchema = new mongoose.Schema(
    {
        quizTitle: {
            type: String,
            required: true,
        },
        quizDescription: {
            type: String,
            required: true,
        },
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        instructor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        duration: {
            type: Number, // in minutes
            required: true,
        },
        passingScore: {
            type: Number, // percentage
            default: 60,
        },
        questions: [
            {
                questionText: {
                    type: String,
                    required: true,
                },
                questionType: {
                    type: String,
                    enum: ["multiple-choice", "true-false"],
                    default: "multiple-choice",
                },
                options: [
                    {
                        optionText: String,
                        isCorrect: Boolean,
                    },
                ],
                points: {
                    type: Number,
                    default: 1,
                },
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const Quiz = mongoose.model("Quiz", quizSchema);
export default Quiz;
