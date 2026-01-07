# 🎓 LMS - Enrollment System Setup Guide

## ✅ What Has Been Fixed

1. **Removed Hardcoded "Fayjur Rafi"** - Now shows the actual course instructor name
2. **Fixed Enroll Button** - Now functional and makes API calls
3. **Dynamic Enrollments** - Replaces hardcoded "Fayjur Rafi" enrollment with user's own enrollments
4. **Backend Enrollment System** - Complete API for managing enrollments

---

## 📋 Step-by-Step Setup Instructions

### **STEP 1: Install Backend Dependencies**

```bash
cd server
npm install
```

**What gets installed:**
- express (web framework)
- mongoose (MongoDB driver)
- cors (cross-origin support)
- cookie-parser (cookie handling)
- dotenv (environment variables)
- bcryptjs (password hashing)
- jsonwebtoken (authentication)

---

### **STEP 2: Configure MongoDB Connection**

1. Open `server/configs/mongodb.js`
2. Update your MongoDB connection string:

```javascript
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/lms";
    await mongoose.connect(mongoURI);
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
```

**For MongoDB Atlas (Cloud):**
- Create account at https://www.mongodb.com/cloud/atlas
- Create `.env` file in server folder:
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/lms?retryWrites=true&w=majority
```

**For Local MongoDB:**
- Install MongoDB locally or use Docker
- Default: `mongodb://localhost:27017/lms`

---

### **STEP 3: Install Frontend Dependencies**

```bash
cd client
npm install
```

---

### **STEP 4: Start the Server**

```bash
cd server
npm start
```

You should see:
```
✅ Server running on http://localhost:4000
✅ MongoDB connected successfully
```

---

### **STEP 5: Start the Client**

In a new terminal:

```bash
cd client
npm run dev
```

You should see:
```
Local: http://localhost:5173
```

---

## 🧪 Testing the Enrollment System

### **Test 1: Create Courses in Database**

Since you need courses to enroll in, follow these steps:

1. **Connect to MongoDB**
   - Use MongoDB Compass (GUI) or MongoDB Shell
   - Connection string: `mongodb://localhost:27017/lms` (local) or your Atlas connection

2. **Insert Sample Courses**

Use this script to seed courses. Create a file `server/scripts/seedCourses.js`:

```javascript
import mongoose from "mongoose";
import Course from "../models/Course.js";
import User from "../models/User.js";

const seedCourses = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/lms"
    );
    console.log("Connected to MongoDB");

    // Get first educator or create one
    let educator = await User.findOne({ role: "educator" });
    
    if (!educator) {
      educator = await User.create({
        name: "John Doe",
        email: "educator@example.com",
        password: "hashedPassword123",
        role: "educator",
      });
      console.log("Created educator:", educator.name);
    }

    // Sample courses
    const courses = [
      {
        courseTitle: "React Fundamentals",
        courseDescription: "Learn React from scratch with hands-on projects",
        coursePrice: 99.99,
        discount: 20,
        courseThumbnail: "https://via.placeholder.com/300x200?text=React+Course",
        courseContent: [
          {
            chapterTitle: "Chapter 1: Introduction",
            chapterContent: [
              {
                lectureTitle: "What is React",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 15,
                lecturePreviewFree: true,
              },
              {
                lectureTitle: "Setup Environment",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 20,
                lecturePreviewFree: false,
              },
            ],
          },
        ],
        instructor: educator._id,
        courseRatings: [],
        enrolledStudents: [],
      },
      {
        courseTitle: "JavaScript Advanced",
        courseDescription: "Master advanced JavaScript concepts",
        coursePrice: 79.99,
        discount: 15,
        courseThumbnail: "https://via.placeholder.com/300x200?text=JS+Course",
        courseContent: [
          {
            chapterTitle: "Chapter 1: Closures",
            chapterContent: [
              {
                lectureTitle: "Understanding Closures",
                lectureUrl: "https://youtu.be/dQw4w9WgXcQ",
                lectureDuration: 25,
                lecturePreviewFree: true,
              },
            ],
          },
        ],
        instructor: educator._id,
        courseRatings: [],
        enrolledStudents: [],
      },
    ];

    // Clear existing courses
    await Course.deleteMany({});
    
    // Insert courses
    const createdCourses = await Course.insertMany(courses);
    console.log(`✅ ${createdCourses.length} courses created`);

    // Disconnect
    await mongoose.connection.close();
    console.log("Disconnected from MongoDB");
  } catch (error) {
    console.error("❌ Error seeding courses:", error.message);
    process.exit(1);
  }
};

seedCourses();
```

Run it:
```bash
node server/scripts/seedCourses.js
```

---

### **Test 2: User Signup and Login**

1. Go to http://localhost:5173
2. Click "Create Account"
3. Fill in details and choose role: **Student**
4. Click "Create Account"
5. Login with your credentials

---

### **Test 3: Enroll in a Course**

1. After login (as student), go to "Courses" 
2. Click on any course
3. Click **"Enroll Now"** button
4. You should see: "Successfully enrolled in the course!"
5. Button should change to "Already Enrolled"

---

### **Test 4: View Your Enrollments**

1. Click **"My Enrollments"** in navbar
2. You should see the course you just enrolled in
3. It should show YOUR information, not "Fayjur Rafi"
4. Progress bar and lecture count should display

---

## 📁 New Files Created

```
server/
├── models/
│   ├── Course.js (NEW)
│   └── Enrollment.js (NEW)
├── controllers/
│   └── courseController.js (NEW)
└── routes/
    └── courseRoutes.js (NEW)
```

---

## 🔗 API Endpoints

### Public Endpoints
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get single course

### Protected Endpoints (Require Login)
- `POST /api/courses/enroll` - Enroll in a course
  ```json
  {
    "courseId": "course_id_here"
  }
  ```
- `GET /api/courses/user/enrollments` - Get user's enrolled courses
- `GET /api/courses/:courseId/check-enrollment` - Check if already enrolled

---

## 🐛 Troubleshooting

### Issue: "Cannot find module 'Course'"
**Solution:** Make sure `server/models/Course.js` exists. Run the create command again if needed.

### Issue: "Already enrolled error even for new users"
**Solution:** Check MongoDB connection and ensure Enrollment collection is clean.

### Issue: Enroll button shows "error"
**Solution:** 
1. Check browser console (F12) for error messages
2. Check server terminal for API errors
3. Ensure both server and client are running
4. Make sure you're logged in as a student

### Issue: "My Enrollments" shows empty page
**Solution:**
1. Try enrolling in a course first
2. Refresh the page (F5)
3. Check if user is logged in
4. Check MongoDB Enrollments collection

### Issue: "Fayjur Rafi" still showing
**Solution:** Clear browser cache (Ctrl+Shift+Delete) and refresh

---

## 📝 What Changed in Your Project

### Client Changes:
- `src/context/AppContext.jsx` - Now fetches enrollments from API
- `src/pages/student/CourseDetails.jsx` - Enroll button now works

### Server Changes:
- New enrollment and course management system
- API endpoints for enrollment operations

### Structure Maintained:
- ✅ Project folder structure unchanged
- ✅ All existing components work as before
- ✅ No breaking changes to existing code

---

## ✨ Next Steps (Optional)

1. **Add More Courses**: Run seedCourses.js multiple times with different course data
2. **Implement Progress Tracking**: Track which lectures students complete
3. **Add Ratings**: Allow students to rate courses
4. **Create Certificates**: Generate certificates on course completion

---

## 💡 Key Functions

**Enroll in Course:**
```javascript
handleEnroll = async () => {
  await api.post("/courses/enroll", { courseId: id });
}
```

**Get My Enrollments:**
```javascript
GET /api/courses/user/enrollments
// Returns: Array of enrollment objects with course data
```

**Check if Enrolled:**
```javascript
GET /api/courses/:courseId/check-enrollment
// Returns: { isEnrolled: true/false }
```

---

## 🎯 Summary

Your LMS enrollment system is now fully functional! 

- ✅ Enroll button works
- ✅ Shows your enrollments (not hardcoded student)
- ✅ Shows actual instructor name
- ✅ Prevents duplicate enrollments
- ✅ Proper database structure

**Happy teaching! 🚀**
