# Backend Implementation Guide

## ✅ Completed Features

### 1. Course Management (Educator)
- ✅ Create courses
- ✅ Add chapters to courses
- ✅ Add lectures (video links like YouTube) to chapters
- ✅ Add PDF resources to courses
- ✅ View all courses created by educator
- ✅ View enrolled students and their progress

### 2. Student Enrollment & Progress
- ✅ Browse all courses (public)
- ✅ View course details with preview lectures
- ✅ Enroll in courses
- ✅ Access full course content (only after enrollment)
- ✅ Mark lectures as complete/incomplete
- ✅ Track progress with percentage
- ✅ View all enrolled courses

### 3. Access Control
- ✅ Public can view course list (without content)
- ✅ Only enrolled students can see full course content
- ✅ Only course instructor can add/edit content
- ✅ Progress tracking per student

## 🚀 How to Run

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Setup Environment Variables
Create a `.env` file in the server directory:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 3. Start Server
```bash
cd server
npm start
# or
node server.js
```

Server will run on: `http://localhost:4000`

## 🧪 Testing the API

### Step 1: Register Users

**Register an Educator:**
```bash
POST http://localhost:4000/api/auth/register
Content-Type: application/json

{
  "name": "John Teacher",
  "email": "teacher@example.com",
  "password": "password123",
  "role": "educator"
}
```

**Register a Student:**
```bash
POST http://localhost:4000/api/auth/register
Content-Type: application/json

{
  "name": "Jane Student",
  "email": "student@example.com",
  "password": "password123",
  "role": "student"
}
```

### Step 2: Login as Educator

```bash
POST http://localhost:4000/api/auth/login
Content-Type: application/json

{
  "email": "teacher@example.com",
  "password": "password123"
}
```

### Step 3: Create a Course

```bash
POST http://localhost:4000/api/courses/create
Content-Type: application/json
Cookie: token=your_jwt_token

{
  "courseTitle": "Complete Web Development Bootcamp",
  "courseDescription": "Learn HTML, CSS, JavaScript, React and Node.js",
  "coursePrice": 4999,
  "discount": 20,
  "courseThumbnail": "https://example.com/web-dev.jpg"
}
```

### Step 4: Add Chapter

```bash
POST http://localhost:4000/api/courses/add-chapter
Content-Type: application/json
Cookie: token=your_jwt_token

{
  "courseId": "course_id_from_step_3",
  "chapterTitle": "Introduction to HTML"
}
```

### Step 5: Add Lectures

```bash
POST http://localhost:4000/api/courses/add-lecture
Content-Type: application/json
Cookie: token=your_jwt_token

{
  "courseId": "course_id_from_step_3",
  "chapterIndex": 0,
  "lectureTitle": "HTML Basics - Getting Started",
  "lectureUrl": "https://www.youtube.com/watch?v=xxxxx",
  "lectureDuration": 900,
  "lecturePreviewFree": true
}
```

### Step 6: Add PDF

```bash
POST http://localhost:4000/api/courses/add-pdf
Content-Type: application/json
Cookie: token=your_jwt_token

{
  "courseId": "course_id_from_step_3",
  "pdfTitle": "HTML Cheat Sheet",
  "pdfUrl": "https://example.com/html-cheatsheet.pdf"
}
```

### Step 7: Student Enrollment

**Login as Student:**
```bash
POST http://localhost:4000/api/auth/login
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "password123"
}
```

**Browse Courses:**
```bash
GET http://localhost:4000/api/courses
```

**Enroll in Course:**
```bash
POST http://localhost:4000/api/courses/enroll
Content-Type: application/json
Cookie: token=student_jwt_token

{
  "courseId": "course_id_here"
}
```

**Access Full Course Content:**
```bash
GET http://localhost:4000/api/courses/{course_id}/content
Cookie: token=student_jwt_token
```

### Step 8: Track Progress

**Mark Lecture as Complete:**
```bash
POST http://localhost:4000/api/enrollments/mark-complete
Content-Type: application/json
Cookie: token=student_jwt_token

{
  "courseId": "course_id_here",
  "chapterIndex": 0,
  "lectureIndex": 0
}
```

**Get Progress:**
```bash
GET http://localhost:4000/api/enrollments/progress/{course_id}
Cookie: token=student_jwt_token
```

## 📊 Database Schema

### Collections:
1. **users** - Stores educators and students
2. **courses** - Stores course information, chapters, lectures, and PDFs
3. **enrollments** - Stores student enrollments and progress tracking

## 🔑 Key Features Implemented

### Access Control:
- ✅ Public users can browse courses but cannot see content
- ✅ Students must enroll to access course content
- ✅ Only course instructor can add/edit course content
- ✅ Only enrolled students can mark lectures as complete

### Progress Tracking:
- ✅ Tracks which lectures are completed
- ✅ Calculates completion percentage
- ✅ Stores completion timestamps
- ✅ Can mark/unmark lectures as complete

### Course Structure:
```
Course
├── Basic Info (title, description, price, thumbnail)
├── Chapters
│   └── Lectures (title, video URL, duration, preview status)
├── PDFs (title, URL)
├── Instructor
└── Enrolled Students
```

## 🎯 Next Steps (Optional Enhancements)

1. **File Upload:**
   - Integrate multer for file uploads
   - Store PDFs and thumbnails locally or on cloud storage

2. **Payment Integration:**
   - Add Stripe/PayPal integration
   - Create paid enrollment flow

3. **Ratings & Reviews:**
   - Implement rating system
   - Allow students to review courses

4. **Certificates:**
   - Generate certificates on course completion
   - Add certificate model and endpoints

5. **Video Streaming:**
   - Integrate video hosting service
   - Add video player with progress tracking

6. **Notifications:**
   - Email notifications for enrollments
   - Course update notifications

## 🐛 Testing Checklist

- [ ] Educator can create course
- [ ] Educator can add chapters
- [ ] Educator can add lectures with YouTube links
- [ ] Educator can add PDFs
- [ ] Public users can view course list (no content)
- [ ] Student can enroll in course
- [ ] Enrolled student can access full content
- [ ] Non-enrolled student cannot access content
- [ ] Student can mark lectures as complete
- [ ] Progress percentage updates correctly
- [ ] Educator can view enrolled students
- [ ] Cannot enroll twice in same course

## 📝 Notes

- All protected routes require authentication (JWT token in cookies)
- Educators can only edit their own courses
- Students can only access courses they're enrolled in
- Progress is automatically calculated based on completed lectures
- PDFs and lecture URLs are stored as strings (you'll need to handle file uploads separately)
