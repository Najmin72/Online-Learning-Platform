# Quick Start: Managing Course Content

## For Educators

### Accessing Course Management

1. **Login as Educator**
2. **Go to "My Courses"** from the sidebar
3. **Click on any course** - The entire row is clickable!

### Managing Chapters

#### Add Chapter
1. Click **"Add Chapter"** button (blue, top right)
2. Enter chapter name in modal
3. Click **"Add Chapter"** to confirm

#### Edit Chapter Name
1. Click **"Edit"** next to chapter name
2. Type new name in the input field
3. Press **Enter** or click away to save

#### Delete Chapter
1. Click **"Delete Chapter"** next to chapter
2. Confirm deletion (⚠️ This removes ALL lectures in the chapter)

### Managing Lectures

#### Add Lecture to Chapter
1. Click **"Add Lecture"** next to desired chapter
2. Fill in the modal:
   - **Lecture Title** (required): e.g., "Introduction to React Hooks"
   - **Video URL** (required): YouTube link
   - **Duration**: Length in minutes
   - **Free Preview**: Check if you want non-enrolled students to see this
3. Click **"Add Lecture"**

#### Edit Lecture
1. Click **"Edit"** next to the lecture
2. Modify any field:
   - Title
   - Video URL
   - Duration
   - Free Preview checkbox
3. Click **"Save"** to apply changes

#### Delete Lecture
1. Click **"Delete"** next to the lecture
2. Confirm deletion

### Navigation
- Click the **back arrow** (←) to return to "My Courses"
- All changes are saved immediately

## Features at a Glance

### Course Overview Card
Shows:
- 📸 Course thumbnail
- 💰 Price
- 👥 Number of enrolled students
- 📚 Number of chapters
- 🎥 Total number of lectures

### Chapter Card
Shows:
- Chapter number and title
- Number of lectures in the chapter
- Expandable/collapsible list of lectures

### Lecture Card
Shows:
- ▶️ Play icon
- Lecture title
- Duration
- Free preview badge (if applicable)
- Clickable video URL

## Tips & Best Practices

### Organizing Content
- ✅ Group related lectures in chapters
- ✅ Use descriptive chapter names (e.g., "Getting Started", "Advanced Topics")
- ✅ Order lectures logically (beginner → advanced)
- ✅ Mark introductory lectures as "Free Preview" to attract students

### Lecture Management
- ✅ Keep lecture titles concise but descriptive
- ✅ Specify accurate durations to help students plan
- ✅ Test video URLs before adding
- ✅ Offer 1-2 free preview lectures per course

### Content Strategy
- 📌 Start with an introduction lecture (free preview)
- 📌 End each chapter with a summary or project
- 📌 Add 5-10 lectures per chapter for optimal learning
- 📌 Keep individual lectures under 20 minutes when possible

## Keyboard Shortcuts

- **Enter**: Save when editing chapter name
- **Esc**: Close modals
- **Tab**: Navigate between form fields

## Common Workflows

### Adding a New Chapter with Lectures
```
1. Click "Add Chapter"
2. Enter "Chapter 1: Introduction"
3. Click "Add Lecture" for that chapter
4. Add first lecture: "Welcome to the Course"
5. Check "Free Preview"
6. Click "Add Lecture" again
7. Add second lecture: "Course Overview"
8. Continue adding lectures...
```

### Reorganizing Content
```
1. Navigate to course management
2. Edit chapter names for clarity
3. Delete unwanted lectures
4. Add new lectures to fill gaps
5. Mark appropriate lectures as free preview
```

### Updating Course After Feedback
```
1. Go to "My Courses"
2. Click on course needing updates
3. Find the chapter to modify
4. Click "Edit" on outdated lectures
5. Update video URLs or titles
6. Save changes
```

## Notifications

You'll see toast notifications for:
- ✅ **Green**: Success (Chapter added, Lecture updated, etc.)
- ❌ **Red**: Error (Failed to add, Not authorized, etc.)
- ℹ️ **Blue**: Information

## Safety Features

### Confirmation Dialogs
You'll be asked to confirm when:
- Deleting a chapter (removes all its lectures)
- Deleting a lecture

### Auto-Save
- Chapter edits save when you press Enter or click away
- Lecture edits save when you click "Save" button
- All changes sync with enrolled students immediately

### Data Protection
- Only YOU can edit your courses
- Students cannot modify course content
- Changes are logged and tracked

## Troubleshooting

### "Course not found" error
- ✔️ Make sure you clicked on a valid course
- ✔️ Refresh the page and try again

### Changes not appearing
- ✔️ Check your internet connection
- ✔️ Make sure you clicked Save
- ✔️ Refresh the page

### Cannot add lecture
- ✔️ Ensure Title and Video URL are filled
- ✔️ Check if you're logged in as the instructor
- ✔️ Verify the chapter exists

### "Unauthorized" error
- ✔️ You can only edit your own courses
- ✔️ Make sure you're logged in as an educator
- ✔️ Try logging out and back in

## Support

If you encounter issues:
1. Check this guide first
2. Refresh the page and try again
3. Clear browser cache
4. Contact support with:
   - Course ID
   - What you were trying to do
   - Error message (if any)

---

## Quick Reference: API Endpoints (For Developers)

```
GET    /api/courses/:id                     - Get course details
POST   /api/courses/add-chapter             - Add new chapter
PUT    /api/courses/update-chapter          - Update chapter title
DELETE /api/courses/delete-chapter          - Delete chapter
POST   /api/courses/add-lecture             - Add new lecture
PUT    /api/courses/update-lecture          - Update lecture details
DELETE /api/courses/delete-lecture          - Delete lecture
GET    /api/courses/educator/my-courses     - Get educator's courses
```

All endpoints require authentication (JWT cookie).

---

**Last Updated**: January 2026
**Version**: 1.0
