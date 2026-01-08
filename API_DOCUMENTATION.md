# Backend API Documentation

## Base URL
```
http://localhost:4000/api
```

## Authentication
All protected routes require a JWT token stored in cookies.

---

## 🔐 Auth Routes (`/api/auth`)

### 1. Register User
- **POST** `/api/auth/register`
- **Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student" // or "educator"
}
```

### 2. Login User
- **POST** `/api/auth/login`
- **Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. Logout User
- **POST** `/api/auth/logout`
- **Protected:** Yes

---

## 📚 Course Routes (`/api/courses`)

### Public Routes

#### 1. Get All Courses
- **GET** `/api/courses`
- **Description:** Returns all courses with limited info (no content)

#### 2. Get Course by ID
- **GET** `/api/courses/:id`
- **Description:** Returns course with only free preview lectures

### Protected Routes (Educator)

#### 3. Create Course
- **POST** `/api/courses/create`
- **Protected:** Yes (Educator only)
- **Body:**
```json
{
  "courseTitle": "Web Development Bootcamp",
  "courseDescription": "Complete web development course",
  "coursePrice": 4999,
  "discount": 10,
  "courseThumbnail": "https://example.com/thumbnail.jpg"
}
```

#### 4. Add Chapter to Course
- **POST** `/api/courses/add-chapter`
- **Protected:** Yes (Educator only - must be course instructor)
- **Body:**
```json
{
  "courseId": "course_id_here",
  "chapterTitle": "Introduction to HTML"
}
```

#### 5. Add Lecture to Chapter
- **POST** `/api/courses/add-lecture`
- **Protected:** Yes (Educator only - must be course instructor)
- **Body:**
```json
{
  "courseId": "course_id_here",
  "chapterIndex": 0,
  "lectureTitle": "HTML Basics",
  "lectureUrl": "https://youtube.com/watch?v=xxxxx",
  "lectureDuration": 600,
  "lecturePreviewFree": true
}
```

#### 6. Add PDF to Course
- **POST** `/api/courses/add-pdf`
- **Protected:** Yes (Educator only - must be course instructor)
- **Body:**
```json
{
  "courseId": "course_id_here",
  "pdfTitle": "HTML Cheat Sheet",
  "pdfUrl": "https://example.com/html-cheatsheet.pdf"
}
```

#### 7. Get Educator's Courses
- **GET** `/api/courses/educator/my-courses`
- **Protected:** Yes (Educator only)
- **Description:** Returns all courses created by the logged-in educator

### Protected Routes (Student)

#### 8. Enroll in Course
- **POST** `/api/courses/enroll`
- **Protected:** Yes (Student)
- **Body:**
```json
{
  "courseId": "course_id_here"
}
```

#### 9. Get User's Enrolled Courses
- **GET** `/api/courses/user/enrollments`
- **Protected:** Yes (Student)
- **Description:** Returns all courses the student is enrolled in

#### 10. Check Enrollment Status
- **GET** `/api/courses/:courseId/check-enrollment`
- **Protected:** Yes
- **Description:** Check if current user is enrolled in the course

#### 11. Get Course Content (Full Access)
- **GET** `/api/courses/:id/content`
- **Protected:** Yes
- **Description:** Returns full course content with all lectures and PDFs
- **Access:** Only for enrolled students or course instructor

---

## 📊 Enrollment/Progress Routes (`/api/enrollments`)

### 1. Mark Lecture as Complete
- **POST** `/api/enrollments/mark-complete`
- **Protected:** Yes (Student must be enrolled)
- **Body:**
```json
{
  "courseId": "course_id_here",
  "chapterIndex": 0,
  "lectureIndex": 2
}
```
- **Response:**
```json
{
  "success": true,
  "message": "Lecture marked as complete",
  "data": {
    "completedLectures": [...],
    "lecturesCompleted": 3,
    "totalLectures": 10,
    "progressPercentage": 30
  }
}
```

### 2. Mark Lecture as Incomplete
- **POST** `/api/enrollments/mark-incomplete`
- **Protected:** Yes (Student must be enrolled)
- **Body:**
```json
{
  "courseId": "course_id_here",
  "chapterIndex": 0,
  "lectureIndex": 2
}
```

### 3. Get Course Progress
- **GET** `/api/enrollments/progress/:courseId`
- **Protected:** Yes (Student must be enrolled)
- **Description:** Returns student's progress for a specific course

### 4. Get Course Students (Educator)
- **GET** `/api/enrollments/students/:courseId`
- **Protected:** Yes (Educator only - must be course instructor)
- **Description:** Returns list of all students enrolled in the course with their progress

---

## 📋 Data Models

### Course Model
```javascript
{
  courseTitle: String,
  courseDescription: String,
  coursePrice: Number,
  discount: Number,
  courseThumbnail: String,
  courseContent: [
    {
      chapterTitle: String,
      chapterContent: [
        {
          lectureTitle: String,
          lectureUrl: String, // YouTube or video link
          lectureDuration: Number, // in seconds
          lecturePreviewFree: Boolean
        }
      ]
    }
  ],
  coursePdfs: [
    {
      pdfTitle: String,
      pdfUrl: String,
      uploadedAt: Date
    }
  ],
  instructor: ObjectId (ref: User),
  enrolledStudents: [ObjectId (ref: User)],
  courseRatings: [
    {
      userId: ObjectId (ref: User),
      rating: Number,
      comment: String
    }
  ],
  timestamps: true
}
```

### Enrollment Model
```javascript
{
  student: ObjectId (ref: User),
  course: ObjectId (ref: Course),
  progress: {
    completedLectures: [
      {
        chapterIndex: Number,
        lectureIndex: Number,
        completedAt: Date
      }
    ],
    lecturesCompleted: Number,
    totalLectures: Number,
    progressPercentage: Number
  },
  enrolledAt: Date,
  timestamps: true
}
```

### User Model
```javascript
{
  name: String,
  email: String,
  password: String (hashed),
  role: String, // "student" or "educator"
  imageUrl: String,
  timestamps: true
}
```

---

## 🔄 Typical User Flow

### For Educator:
1. Register/Login as educator
2. Create a course (`POST /api/courses/create`)
3. Add chapters (`POST /api/courses/add-chapter`)
4. Add lectures to chapters (`POST /api/courses/add-lecture`)
5. Add PDFs (`POST /api/courses/add-pdf`)
6. View enrolled students (`GET /api/enrollments/students/:courseId`)
7. Manage courses (`GET /api/courses/educator/my-courses`)

### For Student:
1. Register/Login as student
2. Browse courses (`GET /api/courses`)
3. View course details (`GET /api/courses/:id`)
4. Enroll in course (`POST /api/courses/enroll`)
5. Access course content (`GET /api/courses/:id/content`)
6. Mark lectures as complete (`POST /api/enrollments/mark-complete`)
7. Track progress (`GET /api/enrollments/progress/:courseId`)
8. View enrolled courses (`GET /api/courses/user/enrollments`)

---

## 🔒 Access Control

- **Public:** Anyone can view course list and basic course info
- **Enrolled Students Only:** Can access full course content and track progress
- **Course Instructor Only:** Can add/edit course content and view student list
- **Authenticated Users:** Can enroll in courses and view their enrollments

---

## Error Responses

All error responses follow this format:
```json
{
  "success": false,
  "message": "Error message here"
}
```

Common status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error
