# Testing Guide: Student Course Flow

## Quick Test Checklist

### Setup
1. Start backend: `cd server && npm start`
2. Start frontend: `cd client && npm run dev`
3. Ensure MongoDB is running
4. (Optional) Seed database: `cd server && node scripts/seedDatabase.js`

---

## Test Scenario 1: New Student Registration & Enrollment

### Step 1: Create Account
- [ ] Go to `http://localhost:5173/signup`
- [ ] Enter:
  - Name: "Test Student"
  - Email: "student@test.com"
  - Password: "password123"
  - Role: "student"
- [ ] Click "Sign Up"
- [ ] Should redirect to `/my-enrollments`
- [ ] Should show "You haven't enrolled in any courses yet"

### Step 2: Browse Courses
- [ ] Click logo or "Home" to go to `/`
- [ ] Should see featured courses
- [ ] Click "Browse All Courses" or use search
- [ ] Should navigate to `/course-list`

### Step 3: View Course Details
- [ ] Click on any course card
- [ ] Should navigate to `/course/:id`
- [ ] Should see:
  - Course thumbnail
  - Title, instructor, rating
  - Description
  - Price with discount
  - Course curriculum (chapters hidden if not enrolled)
  - "Enroll Now" button

### Step 4: Enroll in Course
- [ ] Click "Enroll Now" button
- [ ] Should show success message
- [ ] Button should change to "Go to Course"
- [ ] Course chapters should now be visible

### Step 5: Access Course Player
- [ ] Click "Go to Course" button
- [ ] Should navigate to `/player/:courseId`
- [ ] Should see:
  - Left sidebar with chapters/lectures
  - Video player in main area
  - Lecture title and description
  - "Mark Complete" button
  - PDF downloads section (if available)

### Step 6: Mark Lecture Complete
- [ ] Click "Mark Complete" button
- [ ] Button should change to "Mark Incomplete" with green checkmark
- [ ] Progress should update in console

### Step 7: Check My Enrollments
- [ ] Click "My Enrollments" in navbar
- [ ] Should navigate to `/my-enrollments`
- [ ] Should see enrolled course with:
  - Course thumbnail and title
  - Progress bar (should show some progress)
  - "1 / X Lectures" completed
  - Course duration
  - "Continue" button

### Step 8: Continue Course
- [ ] Click "Continue" button
- [ ] Should navigate back to `/player/:courseId`
- [ ] Should load with same lecture or first incomplete lecture

---

## Test Scenario 2: Returning Student

### Step 1: Login
- [ ] Go to `http://localhost:5173/login`
- [ ] Enter credentials
- [ ] Click "Login"
- [ ] Should redirect to `/my-enrollments`

### Step 2: View Progress
- [ ] Should see all enrolled courses
- [ ] Progress bars should show correct completion percentage
- [ ] Lecture counts should be accurate

### Step 3: Complete More Lectures
- [ ] Click "Continue" on any course
- [ ] Go through multiple lectures
- [ ] Mark each as complete
- [ ] Watch progress update

### Step 4: Check 100% Completion
- [ ] Mark all lectures complete
- [ ] Go to `/my-enrollments`
- [ ] Course should show 100% progress
- [ ] Button should say "Completed"

---

## Test Scenario 3: Navigation & Routing

### Test All Navigation Links
- [ ] Logo → Should go to `/`
- [ ] Home (if visible) → Should go to `/`
- [ ] My Enrollments → Should go to `/my-enrollments`
- [ ] Login/Signup buttons → Should go to `/login` or `/signup`
- [ ] Logout → Should clear session and go to `/login`

### Test Direct URL Access
- [ ] `/` - Home page loads
- [ ] `/course-list` - Course list loads
- [ ] `/course/:id` - Course details load
- [ ] `/my-enrollments` - Enrollments load (requires auth)
- [ ] `/player/:courseId` - Player loads (requires enrollment)
- [ ] `/login` - Login page loads
- [ ] `/signup` - Signup page loads

### Test Navigation Without Refresh
- [ ] Click any link
- [ ] Page should render immediately
- [ ] Should NOT require manual refresh
- [ ] URL should change correctly

---

## Test Scenario 4: Error Handling

### Test Unauthenticated Access
- [ ] Logout
- [ ] Try to access `/my-enrollments`
- [ ] Should show "Please login" message

### Test Non-Enrolled Access
- [ ] Login
- [ ] Try to access `/player/:courseId` for a course you're not enrolled in
- [ ] Should show error or redirect

### Test Invalid Course ID
- [ ] Go to `/course/invalid-id-123`
- [ ] Should handle gracefully (show error or 404)

---

## Test Scenario 5: Data Persistence

### Test After Page Refresh
- [ ] Enroll in a course
- [ ] Mark a lecture complete
- [ ] Refresh page
- [ ] Go to `/my-enrollments`
- [ ] Progress should still be saved
- [ ] Go to `/player/:courseId`
- [ ] Lecture should still show as complete

### Test After Logout/Login
- [ ] Mark lectures complete
- [ ] Logout
- [ ] Login again
- [ ] Progress should be preserved

---

## Common Issues & Solutions

### Issue: "You haven't enrolled in any courses yet" but I enrolled
**Solution**: Check browser console for API errors. Verify:
- Backend is running
- JWT token is valid
- `/courses/user/enrollments` endpoint returns data

### Issue: Course content not showing in My Enrollments
**Solution**: 
- Check `enrolledCourses` in AppContext
- Verify it contains `course` object (not just ID)
- Check browser console for errors

### Issue: Player page shows "Not enrolled"
**Solution**:
- Verify enrollment in database
- Check `/courses/:courseId/check-enrollment` response
- Ensure JWT token is included in request headers

### Issue: Progress not updating after marking complete
**Solution**:
- Check browser Network tab for API response
- Verify `/enrollment/mark-complete` returns success
- Check if page refreshes progress data

### Issue: Navigation changes URL but doesn't render page
**Solution**: ✅ Fixed by adding `key={location.pathname}` to Outlet and Routes

### Issue: Video not playing
**Solution**:
- Verify YouTube URL format is correct
- Check video ID extraction logic
- Ensure video is not private/restricted

---

## API Testing (Optional)

### Using Postman/Thunder Client

#### 1. Register User
```http
POST http://localhost:4000/api/auth/signup
Content-Type: application/json

{
  "name": "Test Student",
  "email": "student@test.com",
  "password": "password123",
  "role": "student"
}
```

#### 2. Login
```http
POST http://localhost:4000/api/auth/login
Content-Type: application/json

{
  "email": "student@test.com",
  "password": "password123"
}
```
Save the `token` from response.

#### 3. Get All Courses
```http
GET http://localhost:4000/api/courses
```

#### 4. Enroll in Course
```http
POST http://localhost:4000/api/courses/enroll
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "courseId": "COURSE_ID_FROM_STEP_3"
}
```

#### 5. Get My Enrollments
```http
GET http://localhost:4000/api/courses/user/enrollments
Authorization: Bearer YOUR_TOKEN_HERE
```

#### 6. Mark Lecture Complete
```http
POST http://localhost:4000/api/enrollment/mark-complete
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "courseId": "YOUR_COURSE_ID",
  "chapterIndex": 0,
  "lectureIndex": 0
}
```

---

## Expected Results Summary

✅ **Authentication**: Login/signup works, redirects correctly
✅ **Course Browsing**: Can view all courses, search, filter
✅ **Enrollment**: Can enroll in courses with one click
✅ **My Enrollments**: Shows all enrolled courses with accurate progress
✅ **Course Player**: Plays videos, can mark complete/incomplete
✅ **Progress Tracking**: Updates in real-time, persists after refresh
✅ **Navigation**: All links work, no refresh needed
✅ **PDF Access**: Can view and download course PDFs
✅ **Responsive**: Works on desktop, tablet, mobile

---

## Performance Checklist

- [ ] Home page loads in < 2 seconds
- [ ] Course list loads in < 2 seconds
- [ ] Course player loads in < 2 seconds
- [ ] Video starts playing quickly
- [ ] Progress updates without lag
- [ ] No console errors
- [ ] No memory leaks (check DevTools Performance tab)

---

## Browser Testing

Test on:
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

Test responsive design:
- [ ] Mobile (375px)
- [ ] Tablet (768px)
- [ ] Desktop (1024px+)

---

## Database Verification

### Check MongoDB Collections

#### Users Collection
```javascript
db.users.find({ email: "student@test.com" })
// Should show user with role: "student"
```

#### Enrollments Collection
```javascript
db.enrollments.find({ student: USER_ID })
// Should show enrollment with progress data
```

#### Courses Collection
```javascript
db.courses.findOne({ _id: COURSE_ID })
// Should show course with enrolledStudents array containing user ID
```

---

## Cleanup After Testing

```javascript
// Delete test user
db.users.deleteOne({ email: "student@test.com" })

// Delete test enrollments
db.enrollments.deleteMany({ student: USER_ID })

// Remove user from course enrolledStudents
db.courses.updateMany(
  { enrolledStudents: USER_ID },
  { $pull: { enrolledStudents: USER_ID } }
)
```

---

## Next Testing Phase

After completing above tests:
1. Test educator features (course creation, student management)
2. Test concurrent users (multiple students in same course)
3. Test data integrity (ensure progress calculates correctly)
4. Stress test (many courses, many lectures)
5. Security test (try accessing unauthorized content)
