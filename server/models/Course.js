import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
    {
        courseTitle: {
            type: String,
            required: true,
        },
        courseDescription: {
            type: String,
            required: true,
        },
        coursePrice: {
            type: Number,
            required: true,
        },
        discount: {
            type: Number,
            default: 0,
        },
        courseThumbnail: {
            type: String,
            required: true,
        },
        courseContent: [
            {
                chapterTitle: String,
                chapterContent: [
                    {
                        lectureTitle: String,
                        lectureUrl: String, // YouTube or video link
                        lectureDuration: Number,
                        lecturePreviewFree: Boolean,
                    },
                ],
            },
        ],
        coursePdfs: [
            {
                pdfTitle: String,
                pdfUrl: String,
                uploadedAt: {
                    type: Date,
                    default: Date.now,
                },
            },
        ],
        instructor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        enrolledStudents: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        courseRatings: [
            {
                userId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User",
                },
                rating: Number,
                comment: String,
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
        deactivatedAt: {
            type: Date,
            default: null,
        },
        deactivatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        deactivationReason: {
            type: String,
            default: "",
        },
    },
    { timestamps: true }
);

const Course = mongoose.model("Course", courseSchema);
export default Course;
