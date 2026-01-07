import mongoose from "mongoose";
import Course from "../models/Course.js";
import User from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

const seedCourses = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/lms";
    await mongoose.connect(mongoURI);
    console.log("✅ Connected to MongoDB");

    // Get or create instructor
    let instructor = await User.findOne({ role: "educator" });
    
    if (!instructor) {
      instructor = await User.create({
        name: "John Doe",
        email: "educator@example.com",
        password: "hashedPassword123", // In real app, should be hashed
        role: "educator",
      });
      console.log("✅ Created instructor:", instructor.name);
    } else {
      console.log("✅ Using existing instructor:", instructor.name);
    }

    // Sample courses
    const courses = [
      {
        courseTitle: "React Fundamentals",
        courseDescription: "Learn React from scratch with hands-on projects. Master JSX, components, hooks, state management, and build real-world applications.",
        coursePrice: 99.99,
        discount: 20,
        courseThumbnail: "https://via.placeholder.com/400x300?text=React+Fundamentals",
        courseContent: [
          {
            chapterTitle: "Chapter 1: Introduction to React",
            chapterContent: [
              {
                lectureTitle: "What is React?",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 15,
                lecturePreviewFree: true,
              },
              {
                lectureTitle: "Setting Up Your Environment",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 20,
                lecturePreviewFree: false,
              },
            ],
          },
          {
            chapterTitle: "Chapter 2: Components & JSX",
            chapterContent: [
              {
                lectureTitle: "Functional Components",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 25,
                lecturePreviewFree: true,
              },
              {
                lectureTitle: "JSX Syntax",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 18,
                lecturePreviewFree: false,
              },
            ],
          },
        ],
        instructor: instructor._id,
        courseRatings: [
          {
            userId: null,
            rating: 4,
            comment: "Great course!",
          },
        ],
        enrolledStudents: [],
      },
      {
        courseTitle: "JavaScript Advanced",
        courseDescription: "Master advanced JavaScript concepts including closures, async programming, promises, async/await, and ES6+ features.",
        coursePrice: 79.99,
        discount: 15,
        courseThumbnail: "https://via.placeholder.com/400x300?text=JavaScript+Advanced",
        courseContent: [
          {
            chapterTitle: "Chapter 1: Closures & Scope",
            chapterContent: [
              {
                lectureTitle: "Understanding Closures",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 25,
                lecturePreviewFree: true,
              },
              {
                lectureTitle: "Scope Chain",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 20,
                lecturePreviewFree: false,
              },
            ],
          },
          {
            chapterTitle: "Chapter 2: Async Programming",
            chapterContent: [
              {
                lectureTitle: "Promises Explained",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 30,
                lecturePreviewFree: true,
              },
              {
                lectureTitle: "Async/Await",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 28,
                lecturePreviewFree: false,
              },
            ],
          },
        ],
        instructor: instructor._id,
        courseRatings: [
          {
            userId: null,
            rating: 5,
            comment: "Excellent!",
          },
        ],
        enrolledStudents: [],
      },
      {
        courseTitle: "Node.js & Express",
        courseDescription: "Build scalable backend applications with Node.js and Express. Learn routing, middleware, databases, authentication, and deployment.",
        coursePrice: 89.99,
        discount: 10,
        courseThumbnail: "https://via.placeholder.com/400x300?text=Node.js+Express",
        courseContent: [
          {
            chapterTitle: "Chapter 1: Node.js Basics",
            chapterContent: [
              {
                lectureTitle: "What is Node.js?",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 15,
                lecturePreviewFree: true,
              },
              {
                lectureTitle: "NPM & Packages",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 20,
                lecturePreviewFree: false,
              },
            ],
          },
          {
            chapterTitle: "Chapter 2: Express Framework",
            chapterContent: [
              {
                lectureTitle: "Creating Your First Server",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 22,
                lecturePreviewFree: true,
              },
              {
                lectureTitle: "Routing & Middleware",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 25,
                lecturePreviewFree: false,
              },
            ],
          },
        ],
        instructor: instructor._id,
        courseRatings: [],
        enrolledStudents: [],
      },
      {
        courseTitle: "MongoDB & Databases",
        courseDescription: "Learn database design and MongoDB. Master CRUD operations, indexing, aggregation pipeline, and best practices.",
        coursePrice: 69.99,
        discount: 25,
        courseThumbnail: "https://via.placeholder.com/400x300?text=MongoDB",
        courseContent: [
          {
            chapterTitle: "Chapter 1: Database Basics",
            chapterContent: [
              {
                lectureTitle: "What is MongoDB?",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 18,
                lecturePreviewFree: true,
              },
              {
                lectureTitle: "Collections & Documents",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 20,
                lecturePreviewFree: false,
              },
            ],
          },
        ],
        instructor: instructor._id,
        courseRatings: [],
        enrolledStudents: [],
      },
    ];

    // Clear existing courses
    await Course.deleteMany({});
    console.log("🗑️  Cleared existing courses");

    // Insert courses
    const createdCourses = await Course.insertMany(courses);
    console.log(`✅ ${createdCourses.length} courses created successfully!`);

    // Print course IDs for reference
    createdCourses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.courseTitle} - ID: ${course._id}`);
    });

    // Disconnect
    await mongoose.connection.close();
    console.log("\n✅ Seeding complete! Database connection closed.");
  } catch (error) {
    console.error("❌ Error seeding courses:", error.message);
    process.exit(1);
  }
};

seedCourses();
