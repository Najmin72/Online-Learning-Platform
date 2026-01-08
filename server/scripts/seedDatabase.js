import mongoose from "mongoose";
import dotenv from "dotenv";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Enrollment from "../models/Enrollment.js";
import bcrypt from "bcrypt";

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ MongoDB Connected");
    } catch (error) {
        console.error("❌ MongoDB Connection Error:", error);
        process.exit(1);
    }
};

const seedDatabase = async () => {
    try {
        await connectDB();

        // Clear existing data
        await User.deleteMany({});
        await Course.deleteMany({});
        await Enrollment.deleteMany({});
        console.log("🗑️  Cleared existing data");

        // Create Educators
        const hashedPassword = await bcrypt.hash("password123", 10);

        const educator1 = await User.create({
            name: "Dr. John Smith",
            email: "john.educator@example.com",
            password: hashedPassword,
            role: "educator",
            imageUrl: "https://randomuser.me/api/portraits/men/1.jpg",
        });

        const educator2 = await User.create({
            name: "Prof. Sarah Johnson",
            email: "sarah.educator@example.com",
            password: hashedPassword,
            role: "educator",
            imageUrl: "https://randomuser.me/api/portraits/women/1.jpg",
        });

        console.log("✅ Created Educators");

        // Create Students
        const student1 = await User.create({
            name: "Alice Brown",
            email: "alice.student@example.com",
            password: hashedPassword,
            role: "student",
            imageUrl: "https://randomuser.me/api/portraits/women/2.jpg",
        });

        const student2 = await User.create({
            name: "Bob Wilson",
            email: "bob.student@example.com",
            password: hashedPassword,
            role: "student",
            imageUrl: "https://randomuser.me/api/portraits/men/2.jpg",
        });

        console.log("✅ Created Students");

        // Create Courses
        const webDevCourse = await Course.create({
            courseTitle: "Complete Web Development Bootcamp",
            courseDescription:
                "Master web development with HTML, CSS, JavaScript, React, Node.js, and MongoDB. Build real-world projects and become a full-stack developer.",
            coursePrice: 4999,
            discount: 20,
            courseThumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
            instructor: educator1._id,
            courseContent: [
                {
                    chapterTitle: "Introduction to Web Development",
                    chapterContent: [
                        {
                            lectureTitle: "Welcome to the Course",
                            lectureUrl: "https://www.youtube.com/watch?v=UB1O30fR-EE",
                            lectureDuration: 600,
                            lecturePreviewFree: true,
                        },
                        {
                            lectureTitle: "Setting Up Your Development Environment",
                            lectureUrl: "https://www.youtube.com/watch?v=ysEN5RaKOlA",
                            lectureDuration: 900,
                            lecturePreviewFree: true,
                        },
                        {
                            lectureTitle: "How the Web Works",
                            lectureUrl: "https://www.youtube.com/watch?v=hJHvdBlSxug",
                            lectureDuration: 1200,
                            lecturePreviewFree: false,
                        },
                    ],
                },
                {
                    chapterTitle: "HTML Fundamentals",
                    chapterContent: [
                        {
                            lectureTitle: "HTML Basics",
                            lectureUrl: "https://www.youtube.com/watch?v=qz0aGYrrlhU",
                            lectureDuration: 1800,
                            lecturePreviewFree: false,
                        },
                        {
                            lectureTitle: "HTML Forms and Input",
                            lectureUrl: "https://www.youtube.com/watch?v=fNcJuPIZ2WE",
                            lectureDuration: 1500,
                            lecturePreviewFree: false,
                        },
                    ],
                },
                {
                    chapterTitle: "CSS Styling",
                    chapterContent: [
                        {
                            lectureTitle: "CSS Basics",
                            lectureUrl: "https://www.youtube.com/watch?v=1Rs2ND1ryYc",
                            lectureDuration: 2000,
                            lecturePreviewFree: false,
                        },
                        {
                            lectureTitle: "Flexbox Layout",
                            lectureUrl: "https://www.youtube.com/watch?v=JJSoEo8JSnc",
                            lectureDuration: 1800,
                            lecturePreviewFree: false,
                        },
                    ],
                },
            ],
            coursePdfs: [
                {
                    pdfTitle: "HTML Cheat Sheet",
                    pdfUrl: "/docs/html-cheatsheet.pdf",
                },
                {
                    pdfTitle: "CSS Reference Guide",
                    pdfUrl: "/docs/css-guide.pdf",
                },
            ],
        });

        const pythonCourse = await Course.create({
            courseTitle: "Python Programming Masterclass",
            courseDescription:
                "Learn Python from scratch. Cover fundamentals, OOP, data structures, and build real projects. Perfect for beginners and intermediate learners.",
            coursePrice: 3999,
            discount: 15,
            courseThumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935",
            instructor: educator2._id,
            courseContent: [
                {
                    chapterTitle: "Python Basics",
                    chapterContent: [
                        {
                            lectureTitle: "Introduction to Python",
                            lectureUrl: "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
                            lectureDuration: 900,
                            lecturePreviewFree: true,
                        },
                        {
                            lectureTitle: "Variables and Data Types",
                            lectureUrl: "https://www.youtube.com/watch?v=Z1Yd7upQsXY",
                            lectureDuration: 1200,
                            lecturePreviewFree: false,
                        },
                    ],
                },
                {
                    chapterTitle: "Control Flow",
                    chapterContent: [
                        {
                            lectureTitle: "If Statements",
                            lectureUrl: "https://www.youtube.com/watch?v=f4KOjWS_KZs",
                            lectureDuration: 1000,
                            lecturePreviewFree: false,
                        },
                        {
                            lectureTitle: "Loops in Python",
                            lectureUrl: "https://www.youtube.com/watch?v=6iF8Xb7Z3wQ",
                            lectureDuration: 1500,
                            lecturePreviewFree: false,
                        },
                    ],
                },
            ],
            coursePdfs: [
                {
                    pdfTitle: "Python Quick Reference",
                    pdfUrl: "/docs/python-reference.pdf",
                },
            ],
        });

        const datascienceCourse = await Course.create({
            courseTitle: "Data Science with Python",
            courseDescription:
                "Master data science with Python, pandas, numpy, matplotlib, and machine learning. Analyze real datasets and build predictive models.",
            coursePrice: 5999,
            discount: 25,
            courseThumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
            instructor: educator1._id,
            courseContent: [
                {
                    chapterTitle: "Introduction to Data Science",
                    chapterContent: [
                        {
                            lectureTitle: "What is Data Science?",
                            lectureUrl: "https://www.youtube.com/watch?v=ua-CiDNNj30",
                            lectureDuration: 800,
                            lecturePreviewFree: true,
                        },
                    ],
                },
            ],
            coursePdfs: [],
        });

        console.log("✅ Created Courses");

        // Create Enrollments
        const totalLectures1 = webDevCourse.courseContent.reduce(
            (total, chapter) => total + chapter.chapterContent.length,
            0
        );

        await Enrollment.create({
            student: student1._id,
            course: webDevCourse._id,
            progress: {
                completedLectures: [
                    { chapterIndex: 0, lectureIndex: 0, completedAt: new Date() },
                    { chapterIndex: 0, lectureIndex: 1, completedAt: new Date() },
                ],
                lecturesCompleted: 2,
                totalLectures: totalLectures1,
                progressPercentage: Math.round((2 / totalLectures1) * 100),
            },
        });

        // Update enrolled students
        webDevCourse.enrolledStudents.push(student1._id);
        await webDevCourse.save();

        console.log("✅ Created Enrollments");

        console.log("\n📊 Seed Summary:");
        console.log("================");
        console.log("👨‍🏫 Educators: 2");
        console.log("  - john.educator@example.com");
        console.log("  - sarah.educator@example.com");
        console.log("\n👨‍🎓 Students: 2");
        console.log("  - alice.student@example.com");
        console.log("  - bob.student@example.com");
        console.log("\n📚 Courses: 3");
        console.log("  - Complete Web Development Bootcamp");
        console.log("  - Python Programming Masterclass");
        console.log("  - Data Science with Python");
        console.log("\n🔐 All passwords: password123");
        console.log("\n✅ Database seeded successfully!");

        process.exit(0);
    } catch (error) {
        console.error("❌ Error seeding database:", error);
        process.exit(1);
    }
};

seedDatabase();
