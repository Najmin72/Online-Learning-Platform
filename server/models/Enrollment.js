import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema(
    {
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
        progress: {
            completedLectures: [
                {
                    chapterIndex: Number,
                    lectureIndex: Number,
                    completedAt: {
                        type: Date,
                        default: Date.now,
                    },
                },
            ],
            lecturesCompleted: {
                type: Number,
                default: 0,
            },
            totalLectures: Number,
            progressPercentage: {
                type: Number,
                default: 0,
            },
        },
        enrolledAt: {
            type: Date,
            default: Date.now,
        },
        transactionId: {
            type: String,
            default: null,
        },
        paymentStatus: {
            type: String,
            enum: ["pending", "verified", "rejected"],
            default: "pending",
        },
        paymentVerifiedAt: {
            type: Date,
            default: null,
        },
        paymentVerifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
    },
    { timestamps: true }
);

// Index to prevent duplicate enrollments
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

const Enrollment = mongoose.model("Enrollment", enrollmentSchema);
export default Enrollment;
