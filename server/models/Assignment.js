import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
    {
        course: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        assignmentTitle: {
            type: String,
            required: true,
        },
        assignmentQuestion: {
            type: String,
            required: true,
        },
        dueDate: {
            type: Date,
            required: true,
        },
        maxScore: {
            type: Number,
            default: 100,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        submissions: [
            {
                student: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                    required: true,
                },
                submissionLink: {
                    type: String,
                    required: true,
                },
                submittedAt: {
                    type: Date,
                    default: Date.now,
                },
                status: {
                    type: String,
                    enum: ["submitted", "graded"],
                    default: "submitted",
                },
                scoreObtained: {
                    type: Number,
                    default: null,
                },
                feedback: {
                    type: String,
                    default: "",
                },
                gradedAt: {
                    type: Date,
                    default: null,
                },
            },
        ],
    },
    { timestamps: true }
);

// Index for quick lookups
assignmentSchema.index({ course: 1 });
assignmentSchema.index({ "submissions.student": 1 });

const Assignment = mongoose.model("Assignment", assignmentSchema);
export default Assignment;
