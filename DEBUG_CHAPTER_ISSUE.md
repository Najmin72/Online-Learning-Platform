# Debug Guide: Chapter Not Showing in Course Management

## Issue
Chapters are being added successfully (toast shows "Chapter added successfully"), but they don't appear in the course content list.

## Changes Made to Fix

### 1. Updated API Endpoint in ManageCourse.jsx
**Problem**: The component was using `/courses/${courseId}` which returns limited data (only free preview lectures).

**Solution**: Changed to use `/courses/${courseId}/content` which returns full course data for instructors.

```javascript
// OLD (WRONG):
const response = await api.get(`/courses/${courseId}`);

// NEW (CORRECT):
const response = await api.get(`/courses/${courseId}/content`);
```

### 2. Added Debug Logging
Added console logs to help identify where the issue is:

- In `fetchCourse()`: Logs the course data when loaded
- In `handleAddChapter()`: Logs when adding chapter and response
- Before render: Logs course content array and chapter count

## How to Test & Debug

### Step 1: Open Browser Console
1. Open the ManageCourse page
2. Open browser DevTools (F12)
3. Go to Console tab

### Step 2: Check Initial Load
Look for these logs:
```
Course data loaded: {_id: "...", courseTitle: "...", courseContent: [...]}
Rendering course: {...}
Course content array: [...]
Number of chapters: X
```

**Expected**: 
- `courseContent` should be an array
- Should show existing chapters if any

**If you see**:
- `courseContent: undefined` → API is not returning course content
- `courseContent: []` → Course has no chapters yet (normal for new course)
- `courseContent: [{...}]` → Chapters exist but not rendering (UI issue)

### Step 3: Add a Chapter
1. Click "Add Chapter" button
2. Enter a chapter name
3. Click "Add Chapter" in modal

Look for these logs:
```
Adding chapter: "Chapter Name" to course: "courseId"
Add chapter response: {success: true, ...}
Chapter added successfully (toast)
Course data loaded: {...} (after refetch)
```

**Expected**: 
- Should see all 4 log messages
- `courseContent` should now include the new chapter

**If you see**:
- Error in response → Backend issue (check server logs)
- No refetch logs → fetchCourse() not being called
- Chapter in response but not in UI → State update issue

### Step 4: Check Backend Response

In the console, when adding a chapter, expand the "Add chapter response" object:

```javascript
{
  success: true,
  message: "Chapter added successfully",
  data: {
    _id: "...",
    courseTitle: "...",
    courseContent: [
      {
        chapterTitle: "Your New Chapter",
        chapterContent: [],
        _id: "..."
      }
    ]
  }
}
```

The `data.courseContent` array should contain your chapter.

## Common Issues & Solutions

### Issue 1: "Course not found" or 403 Error
**Problem**: User is not authenticated or not the course instructor

**Solution**:
1. Make sure you're logged in as an educator
2. Make sure the course belongs to you
3. Check JWT token in cookies (Application → Cookies)

### Issue 2: Chapter added but not showing
**Problem**: Frontend using wrong API endpoint

**Solution**: ✅ Already fixed - now using `/content` endpoint

### Issue 3: Empty courseContent array after adding
**Problem**: Backend not saving chapter properly

**To Debug**:
1. Check server console for errors
2. Look at MongoDB directly:
   ```javascript
   db.courses.findOne({_id: ObjectId("your-course-id")})
   ```
3. Check if `courseContent` array has items in database

### Issue 4: Chapter shows in API response but not in UI
**Problem**: State not updating or render condition wrong

**To Debug**:
1. Check if `course` state is being updated (React DevTools)
2. Look for the "Rendering course" log - does it show new chapters?
3. Check the render condition: `!course.courseContent || course.courseContent.length === 0`

## Testing Checklist

- [ ] Server is running on port 4000
- [ ] Client is running on port 5173
- [ ] Logged in as educator
- [ ] Course exists and belongs to logged-in educator
- [ ] Browser console is open
- [ ] Can see "Course data loaded" logs
- [ ] Can see course content array in logs
- [ ] When adding chapter, see "Adding chapter" log
- [ ] When adding chapter, see success response
- [ ] After adding, see fresh "Course data loaded" log with new chapter

## Quick Test Commands

### Test Backend API Directly

```bash
# Get course with full content (requires auth)
curl -X GET http://localhost:4000/api/courses/YOUR_COURSE_ID/content \
  -H "Cookie: token=YOUR_JWT_TOKEN"

# Add chapter (requires auth)
curl -X POST http://localhost:4000/api/courses/add-chapter \
  -H "Content-Type: application/json" \
  -H "Cookie: token=YOUR_JWT_TOKEN" \
  -d '{"courseId": "YOUR_COURSE_ID", "chapterTitle": "Test Chapter"}'
```

### Check MongoDB Directly

```javascript
// In MongoDB shell or Compass
db.courses.findOne(
  { _id: ObjectId("YOUR_COURSE_ID") },
  { courseTitle: 1, courseContent: 1 }
)
```

## Expected Behavior After Fix

1. **Load Page**: 
   - Shows existing chapters (if any)
   - Shows "No chapters added yet" if none

2. **Add Chapter**:
   - Modal opens
   - Enter chapter name
   - Click "Add Chapter"
   - Toast shows "Chapter added successfully"
   - Modal closes
   - Chapter appears immediately in the list

3. **View Chapter**:
   - Shows "Chapter X: [Title]"
   - Shows "(0 lectures)" initially
   - Has Edit, Add Lecture, Delete buttons

## If Still Not Working

### Check These Files

1. **server/routes/courseRoutes.js**
   - Verify route exists: `router.get("/:id/content", isAuthenticated, getCourseContent)`

2. **server/controllers/courseController.js**
   - Check `getCourseContent` function
   - Ensure it returns full course data for instructors

3. **client/src/utils/api.js**
   - Check if API base URL is correct
   - Check if credentials are included

### Get More Info

Add this to ManageCourse.jsx right after fetchCourse():

```javascript
useEffect(() => {
  if (course) {
    console.log("=== COURSE STATE UPDATED ===");
    console.log("Course ID:", course._id);
    console.log("Course Title:", course.courseTitle);
    console.log("Course Content Type:", typeof course.courseContent);
    console.log("Course Content:", course.courseContent);
    console.log("Is Array?:", Array.isArray(course.courseContent));
    console.log("Length:", course.courseContent?.length);
    console.log("========================");
  }
}, [course]);
```

This will log every time the course state changes.

## Contact Points

If issue persists, provide:
1. Screenshot of browser console logs
2. Network tab showing the API request/response for `/content` endpoint
3. Server console logs when adding chapter
4. Result of MongoDB query showing the course document

---

**Status**: Fix applied - using correct API endpoint
**Next Step**: Test in browser with console open and review logs
