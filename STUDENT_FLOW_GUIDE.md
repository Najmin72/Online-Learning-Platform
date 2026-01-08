# Complete Student Course Purchase & Usage Flow

## Overview
This document outlines the complete journey of a student from browsing courses to completing them in the Online Learning Platform.

---

## 1. Browse Courses (Home Page)

### Frontend: `/` (Home.jsx)
- **Location**: `client/src/pages/student/Home.jsx`
- **Features**:
  - Hero section with search
  - Featured courses section
  - Call to action
  - Companies section
  - Testimonials

### API Endpoints Used:
```javascript
GET /courses
// Returns all published courses
```

### Components:
- `CourseCard` - Displays course thumbnail, title, instructor, rating, price
- `SearchBar` - Search functionality
- `Hero`, `CallToAction`, `TestimonialsSection`

---

## 2. Search & Filter Courses

### Frontend: `/course-list` or `/course-list/:keyword` (CoursesList.jsx)
- **Location**: `client/src/pages/student/CoursesList.jsx`
- **Features**:
  - Search by keyword
  - Filter by category (Cybersecurity, Data Science, Web Development, JavaScript)
  - Display all matching courses

### Navigation:
```javascript
// From SearchBar component
navigate(`/course-list/${searchKeyword}`);
```

---

## 3. View Course Details

### Frontend: `/course/:id` (CourseDetails.jsx)
- **Location**: `client/src/pages/student/CourseDetails.jsx`
- **Features**:
  - Course thumbnail and preview video
  - Course title, instructor info, rating
  - Course description (rich text)
  - Price with discount
  - Course curriculum (chapters and lectures)
  - Enrollment status check
  - Enroll button

### API Endpoints:
```javascript
// Get course details (limited for non-enrolled users)
GET /courses/:id

// Check if student is enrolled
GET /courses/:courseId/check-enrollment

// Enroll in course
POST /courses/enroll
Body: { courseId: "..." }
```

### Enrollment Process:
1. User clicks "Enroll Now" button
2. System checks if user is logged in
3. If not logged in → redirect to `/login`
4. If logged in → POST request to enroll endpoint
5. Success → Show success message, button changes to "Go to Course"
6. Button now navigates to `/player/:courseId`

---

## 4. My Enrollments Page

### Frontend: `/my-enrollments` (MyEnrollments.jsx)
- **Location**: `client/src/pages/student/MyEnrollments.jsx`
- **Features**:
  - List all enrolled courses
  - Display course thumbnail, title
  - Progress bar showing completion percentage
  - Lectures completed count (e.g., "5 / 10 Lectures")
  - Course duration
  - "Continue" or "Completed" button status

### API Endpoints:
```javascript
// Get all enrolled courses with progress
GET /courses/user/enrollments

// Returns: Array of enrollment objects
{
  _id: "enrollment_id",
  student: "user_id",
  course: {
    _id: "course_id",
    courseTitle: "...",
    courseThumbnail: "...",
    courseContent: [...],
    ...
  },
  progress: {
    lecturesCompleted: 5,
    totalLectures: 10,
    progressPercentage: 50,
    completedLectures: [
      { chapterIndex: 0, lectureIndex: 0, completedAt: "..." },
      ...
    ]
  },
  enrolledAt: "..."
}
```

### Data Structure:
- `enrolledCourses` from AppContext contains enrollment objects
- Each enrollment has:
  - `course`: Full course object (populated)
  - `progress`: Progress tracking data

---

## 5. Course Player

### Frontend: `/player/:courseId` (Player.jsx)
- **Location**: `client/src/pages/student/Player.jsx`
- **Features**:
  - Left sidebar: Course curriculum with chapters/lectures
  - Main area: Video player (YouTube embed)
  - Lecture title and description
  - Mark Complete/Incomplete button
  - PDF downloads section
  - Progress tracking

### API Endpoints:
```javascript
// Get full course content (only for enrolled students)
GET /courses/:courseId/content

// Mark lecture as complete
POST /enrollment/mark-complete
Body: {
  courseId: "...",
  chapterIndex: 0,
  lectureIndex: 0
}

// Mark lecture as incomplete
POST /enrollment/mark-incomplete
Body: {
  courseId: "...",
  chapterIndex: 0,
  lectureIndex: 0
}

// Get progress for specific course
GET /enrollment/progress/:courseId
```

### Access Control:
- Only enrolled students or course instructor can access
- Returns 403 error if not enrolled
- Redirects to course details page

### Video Player:
- Extracts YouTube video ID from URL
- Formats supported:
  - `https://www.youtube.com/watch?v=VIDEO_ID`
  - `https://youtu.be/VIDEO_ID`
- Embeds using `react-youtube` component

### Progress Tracking:
1. When student clicks "Mark Complete":
   - POST to `/enrollment/mark-complete`
   - Updates `completedLectures` array
   - Recalculates `lecturesCompleted` count
   - Updates `progressPercentage`
   - Button changes to "Mark Incomplete" with green checkmark

2. When student clicks "Mark Incomplete":
   - POST to `/enrollment/mark-incomplete`
   - Removes from `completedLectures` array
   - Updates counts and percentage
   - Button changes back to "Mark Complete"

---

## 6. PDF Resources

### Location: Player.jsx (bottom section)
- **Features**:
  - List all course PDFs
  - View in browser
  - Download to device

### PDF Structure in Course:
```javascript
coursePdfs: [
  {
    pdfTitle: "Chapter 1 Notes",
    pdfUrl: "https://example.com/path/to/pdf.pdf"
  },
  ...
]
```

### Actions:
- **View**: Opens PDF in new tab
- **Download**: Downloads PDF file

---

## Complete User Flow Example

### Scenario: Student wants to learn Web Development

1. **Landing** → Student visits `/`
   - Sees featured courses
   - Clicks "Browse All Courses" or searches "Web Development"

2. **Search** → Navigates to `/course-list/web`
   - Filters show relevant courses
   - Clicks on "Complete Web Development Bootcamp"

3. **Details** → Now at `/course/675f1234...`
   - Reviews course content, instructor, price
   - Clicks "Enroll Now"
   - If not logged in → `/login`
   - After login → Enrollment processed
   - Button changes to "Go to Course"

4. **My Enrollments** → Clicks "My Enrollments" in navbar
   - Sees the course with 0% progress
   - Clicks "Continue" button

5. **Player** → Now at `/player/675f1234...`
   - Sees all chapters and lectures
   - Clicks first lecture
   - Watches video
   - Clicks "Mark Complete"
   - Progress updates to 10% (1/10 lectures)

6. **Continue Learning** → Student returns later
   - Goes to `/my-enrollments`
   - Sees 10% progress
   - Clicks "Continue"
   - Returns to player where they left off

7. **Completion** → After all lectures marked complete
   - Progress shows 100%
   - Button shows "Completed"
   - Can still access course content anytime

---

## Database Models

### Enrollment Model:
```javascript
{
  student: ObjectId (ref: 'User'),
  course: ObjectId (ref: 'Course'),
  enrolledAt: Date,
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
  }
}
```

### Course Model (relevant fields):
```javascript
{
  courseTitle: String,
  courseThumbnail: String,
  courseContent: [
    {
      chapterTitle: String,
      chapterDescription: String,
      chapterContent: [
        {
          lectureTitle: String,
          lectureDescription: String,
          lectureVideoUrl: String
        }
      ]
    }
  ],
  coursePdfs: [
    {
      pdfTitle: String,
      pdfUrl: String
    }
  ],
  enrolledStudents: [ObjectId],
  instructor: ObjectId (ref: 'User')
}
```

---

## API Endpoints Summary

### Course APIs:
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/courses` | No | Get all courses |
| GET | `/courses/:id` | No | Get course details (limited) |
| GET | `/courses/:courseId/content` | Yes | Get full course content (enrolled only) |
| POST | `/courses/enroll` | Yes | Enroll in a course |
| GET | `/courses/:courseId/check-enrollment` | Yes | Check enrollment status |
| GET | `/courses/user/enrollments` | Yes | Get user's enrolled courses |

### Enrollment APIs:
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/enrollment/mark-complete` | Yes | Mark lecture complete |
| POST | `/enrollment/mark-incomplete` | Yes | Mark lecture incomplete |
| GET | `/enrollment/progress/:courseId` | Yes | Get course progress |
| GET | `/enrollment/students/:courseId` | Yes | Get enrolled students (educator) |

---

## Authentication Flow

### Login: `/login`
1. User enters email & password
2. POST to `/auth/login`
3. Receives JWT token and user data
4. Saves to localStorage
5. Updates AppContext user state
6. Redirects based on role:
   - Educator → `/educator`
   - Student → `/my-enrollments`

### Signup: `/signup`
1. User enters name, email, password, role
2. POST to `/auth/signup`
3. Account created
4. Auto-login with token
5. Redirects based on role

### Protected Routes:
- `/my-enrollments` - Student only
- `/player/:courseId` - Enrolled students only
- `/educator/*` - Educators only

---

## Payment Integration (Future Enhancement)

### Current: Free Enrollment
- Students can enroll directly
- No payment processing

### Future: Payment Gateway
1. Replace "Enroll Now" with "Buy Now"
2. Integrate Stripe/PayPal/Razorpay
3. Process payment
4. Create enrollment after successful payment
5. Send confirmation email

---

## Key Features

✅ **Course Browsing**: Search, filter, view details
✅ **Enrollment System**: One-click enrollment
✅ **Progress Tracking**: Automatic progress calculation
✅ **Video Player**: YouTube integration
✅ **PDF Resources**: View and download
✅ **Responsive Design**: Works on mobile, tablet, desktop
✅ **Authentication**: JWT-based secure auth
✅ **Real-time Updates**: Progress syncs immediately

---

## Troubleshooting

### Issue: Course content not showing in My Enrollments
- **Cause**: Enrollment data structure mismatch
- **Fix**: Extract `course` from `enrollment.course` object

### Issue: Player page shows "Not enrolled"
- **Cause**: User not enrolled or authentication issue
- **Fix**: Check enrollment status, verify JWT token

### Issue: Progress not updating
- **Cause**: API endpoint error or state not refreshing
- **Fix**: Check browser console, verify API responses

### Issue: Navigation doesn't render page
- **Cause**: React Router not detecting location change
- **Fix**: Added `key={location.pathname}` to Outlet and Routes

---

## Next Steps

1. ✅ Fix My Enrollments display
2. ✅ Ensure Player page works
3. 🔄 Add payment gateway
4. 🔄 Add course ratings/reviews
5. 🔄 Add course completion certificate
6. 🔄 Add discussion forum
7. 🔄 Add quiz/assessment feature
8. 🔄 Add course recommendations

---

## Code Locations Reference

```
client/src/
├── pages/student/
│   ├── Home.jsx                 # Landing page
│   ├── CoursesList.jsx          # Browse/search courses
│   ├── CourseDetails.jsx        # Course details & enrollment
│   ├── MyEnrollments.jsx        # Student's enrolled courses
│   └── Player.jsx               # Course player
├── components/student/
│   ├── CourseCard.jsx           # Course card component
│   ├── SearchBar.jsx            # Search functionality
│   └── Navbar.jsx               # Navigation bar
├── context/
│   └── AppContext.jsx           # Global state management
└── utils/
    └── api.js                   # API utility

server/
├── controllers/
│   ├── courseController.js      # Course CRUD & enrollment
│   └── enrollmentController.js  # Progress tracking
├── models/
│   ├── Course.js               # Course schema
│   ├── Enrollment.js           # Enrollment schema
│   └── User.js                 # User schema
└── routes/
    ├── courseRoutes.js         # Course endpoints
    └── enrollmentRoute.js      # Enrollment endpoints
```
