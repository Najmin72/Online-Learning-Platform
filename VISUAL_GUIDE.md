# Visual Guide: Course Management System

## 🎯 Complete System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     EDUCATOR DASHBOARD                       │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐   │
│  │  Dashboard  │  │  Add Courses │  │  My Courses  ✓  │   │
│  └─────────────┘  └──────────────┘  └─────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Click "My Courses"
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      MY COURSES PAGE                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ All Courses │ Earnings │ Students │ Published On   │   │
│  ├─────────────────────────────────────────────────────┤   │
│  │ 🖼️ Web Dev    │  $500   │    10    │  Jan 1, 2026  │ ◀─┤─ Clickable!
│  │ 🖼️ React      │  $300   │     6    │  Jan 5, 2026  │   │
│  │ 🖼️ Python     │  $700   │    14    │  Dec 28, 2025 │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ Click on any course row
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  ← BACK          MANAGE COURSE: WEB DEVELOPMENT             │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐   │
│  │  🖼️ Course Thumbnail                                 │   │
│  │  Web Development Course                             │   │
│  │  Price: $50  │  Enrolled: 10  │  Chapters: 3       │   │
│  │  Total Lectures: 25                                 │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  COURSE CONTENT              [+ Add Chapter]        │   │
│  │                                                      │   │
│  │  ┌──────────────────────────────────────────────┐  │   │
│  │  │ ▼ Chapter 1: Introduction (5 lectures)       │  │   │
│  │  │    [Edit] [Add Lecture] [Delete Chapter]     │  │   │
│  │  ├──────────────────────────────────────────────┤  │   │
│  │  │  ▶️ Welcome to the Course (10 min) • FREE    │  │   │
│  │  │     [Edit] [Delete]                          │  │   │
│  │  │  ▶️ Course Overview (15 min)                 │  │   │
│  │  │     [Edit] [Delete]                          │  │   │
│  │  │  ▶️ Setting Up Environment (20 min)          │  │   │
│  │  │     [Edit] [Delete]                          │  │   │
│  │  └──────────────────────────────────────────────┘  │   │
│  │                                                      │   │
│  │  ┌──────────────────────────────────────────────┐  │   │
│  │  │ ▼ Chapter 2: HTML Basics (8 lectures)        │  │   │
│  │  │    [Edit] [Add Lecture] [Delete Chapter]     │  │   │
│  │  ├──────────────────────────────────────────────┤  │   │
│  │  │  ▶️ HTML Elements (12 min)                   │  │   │
│  │  │  ▶️ HTML Attributes (18 min)                 │  │   │
│  │  │  ... (6 more lectures)                       │  │   │
│  │  └──────────────────────────────────────────────┘  │   │
│  │                                                      │   │
│  │  ┌──────────────────────────────────────────────┐  │   │
│  │  │ ▶ Chapter 3: CSS Fundamentals (12 lectures)  │  │   │
│  │  │    [Edit] [Add Lecture] [Delete Chapter]     │  │   │
│  │  └──────────────────────────────────────────────┘  │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 🎬 Action Flows

### Flow 1: Add New Chapter
```
User Action                Backend Action           Result
───────────                ──────────────           ──────
Click "Add Chapter"
  │
  ├─→ Modal opens
  │
Enter "Chapter 4"
  │
Click "Add Chapter" ──→  POST /add-chapter  ──→  ✅ Chapter added
  │                      (with courseId,         
  │                       chapterTitle)           
  │                                               
  └─→ Success toast ───→ Refetch course ────→  UI updates
```

### Flow 2: Edit Chapter Name
```
User Action                Backend Action           Result
───────────                ──────────────           ──────
Click "Edit" on Chapter
  │
  ├─→ Inline input appears
  │
Type new name
  │
Press Enter ───────────→ PUT /update-chapter ──→ ✅ Chapter updated
  │                      (courseId, index,
  │                       newTitle)
  │
  └─→ Success toast ───→ Refetch course ─────→ UI updates
```

### Flow 3: Add Lecture to Chapter
```
User Action                Backend Action           Result
───────────                ──────────────           ──────
Click "Add Lecture"
  │
  ├─→ Modal opens
  │
Fill lecture details:
  - Title ────────────┐
  - Video URL ────────┤
  - Duration ─────────├─→ Validate inputs
  - Free Preview ─────┘
  │
Click "Add Lecture" ──→ POST /add-lecture ────→ ✅ Lecture added
  │                     (courseId, chapterIndex,  ↓
  │                      lecture details)         Update enrollments
  │                                               (total lectures)
  │
  └─→ Success toast ──→ Refetch course ───────→ UI updates
```

### Flow 4: Delete Chapter
```
User Action                Backend Action           Result
───────────                ──────────────           ──────
Click "Delete Chapter"
  │
  ├─→ Confirmation dialog
  │    "Delete all lectures too?"
  │
Click "OK" ────────────→ DELETE /delete-chapter → ✅ Chapter removed
  │                      (courseId, index)         ↓
  │                                                Remove from array
  │                                                ↓
  │                                                Update enrollments
  │                                                (recalc total lectures)
  │
  └─→ Success toast ───→ Refetch course ────────→ UI updates
```

### Flow 5: Edit Lecture
```
User Action                Backend Action           Result
───────────                ──────────────           ──────
Click "Edit" on Lecture
  │
  ├─→ Inline form expands
  │    - Title input
  │    - URL input
  │    - Duration input
  │    - Free preview checkbox
  │
Modify fields
  │
Click "Save" ──────────→ PUT /update-lecture ───→ ✅ Lecture updated
  │                      (courseId, chapterIndex,
  │                       lectureIndex, details)
  │
  └─→ Success toast ───→ Refetch course ────────→ UI updates
```

## 📱 UI Components Breakdown

### ManageCourse Page Structure
```
ManageCourse Component
│
├─ Header Section
│  ├─ Back Button (← arrow)
│  ├─ Course Title
│  └─ Subtitle "Manage course content"
│
├─ Course Info Card
│  ├─ Thumbnail Image (left)
│  └─ Stats Grid (right)
│     ├─ Price
│     ├─ Enrolled Students
│     ├─ Chapters Count
│     └─ Total Lectures
│
├─ Course Content Section
│  ├─ Header
│  │  ├─ "Course Content" title
│  │  └─ "Add Chapter" button
│  │
│  └─ Chapters List
│     │
│     ├─ Chapter Card 1
│     │  ├─ Chapter Header
│     │  │  ├─ Title (editable)
│     │  │  └─ Action buttons
│     │  │     ├─ Edit
│     │  │     ├─ Add Lecture
│     │  │     └─ Delete Chapter
│     │  │
│     │  └─ Lectures List
│     │     ├─ Lecture Item 1
│     │     │  ├─ Play icon
│     │     │  ├─ Title, Duration, URL
│     │     │  └─ Edit/Delete buttons
│     │     │
│     │     ├─ Lecture Item 2
│     │     └─ ...
│     │
│     ├─ Chapter Card 2
│     └─ ...
│
├─ Add Chapter Modal (conditional)
│  ├─ Title input
│  └─ Add/Cancel buttons
│
└─ Add Lecture Modal (conditional)
   ├─ Title input
   ├─ URL input
   ├─ Duration input
   ├─ Free preview checkbox
   └─ Add/Cancel buttons
```

## 🎨 Visual States

### Chapter States
```
┌─────────────────────────────────────────┐
│ Normal State                            │
│ ▼ Chapter 1: Introduction (5 lectures) │
│    [Edit] [Add Lecture] [Delete]       │
├─────────────────────────────────────────┤
│   Lectures visible...                   │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Editing State                           │
│ ▼ [Introduction______] [Cancel]        │
│    (type to rename)                     │
├─────────────────────────────────────────┤
│   Lectures visible...                   │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Collapsed State                         │
│ ▶ Chapter 1: Introduction (5 lectures) │
│    [Edit] [Add Lecture] [Delete]       │
└─────────────────────────────────────────┘
```

### Lecture States
```
┌──────────────────────────────────────────┐
│ Normal State                             │
│ ▶️ Welcome to Course (10 min) • FREE     │
│    [Edit] [Delete]                       │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│ Editing State                            │
│ Title: [Welcome to Course________]       │
│ URL:   [https://youtube.com/...]        │
│ Duration: [10] minutes                   │
│ ☑ Free Preview                           │
│ [Save] [Cancel]                          │
└──────────────────────────────────────────┘
```

## 🔄 State Management

### Component State
```javascript
ManageCourse Component
│
├─ course                 // Full course data
├─ loading                // Is data loading?
├─ editingChapter         // Index of chapter being edited
├─ editingLecture         // "chapterIdx-lectureIdx" being edited
├─ showAddChapterModal    // Show add chapter modal?
├─ showAddLectureModal    // Show add lecture modal?
├─ selectedChapterIndex   // Which chapter to add lecture to?
├─ newChapterTitle        // Input for new chapter
└─ newLecture            // Object with new lecture details
   ├─ lectureTitle
   ├─ lectureUrl
   ├─ lectureDuration
   └─ lecturePreviewFree
```

## 🌐 API Endpoints Summary

### Course Management APIs
```
┌─────────────────────────────────────────────────────────┐
│  Endpoint                    Method   Auth   Role       │
├─────────────────────────────────────────────────────────┤
│  /api/courses/:id            GET      No     Any       │
│  /api/courses/create         POST     Yes    Educator  │
│  /api/courses/add-chapter    POST     Yes    Instructor│
│  /api/courses/update-chapter PUT      Yes    Instructor│
│  /api/courses/delete-chapter DELETE   Yes    Instructor│
│  /api/courses/add-lecture    POST     Yes    Instructor│
│  /api/courses/update-lecture PUT      Yes    Instructor│
│  /api/courses/delete-lecture DELETE   Yes    Instructor│
│  /api/courses/educator/my... GET      Yes    Educator  │
└─────────────────────────────────────────────────────────┘
```

## 🎯 User Permissions

```
┌──────────────────────────────────────────────────┐
│  Action             Student  Educator  Instructor│
├──────────────────────────────────────────────────┤
│  View course list      ✅       ✅        ✅     │
│  View course details   ✅       ✅        ✅     │
│  Enroll in course      ✅       ✅        ✅     │
│  Create course         ❌       ✅        ✅     │
│  View "My Courses"     ❌       ✅        ✅     │
│  Manage course         ❌       ❌        ✅*    │
│  Add chapter           ❌       ❌        ✅*    │
│  Edit chapter          ❌       ❌        ✅*    │
│  Delete chapter        ❌       ❌        ✅*    │
│  Add lecture           ❌       ❌        ✅*    │
│  Edit lecture          ❌       ❌        ✅*    │
│  Delete lecture        ❌       ❌        ✅*    │
└──────────────────────────────────────────────────┘
* Only for their own courses
```

## 📊 Data Flow Diagram

```
┌──────────────┐
│   Frontend   │
│  (React UI)  │
└──────┬───────┘
       │
       │ 1. User action (add, edit, delete)
       │
       ▼
┌──────────────┐
│   API Call   │
│  (axios/api) │
└──────┬───────┘
       │
       │ 2. HTTP request (POST/PUT/DELETE)
       │
       ▼
┌──────────────┐
│  Middleware  │
│(isAuthentic) │◄──── JWT Cookie
└──────┬───────┘
       │
       │ 3. Verify user & role
       │
       ▼
┌──────────────┐
│  Controller  │
│  (business   │
│   logic)     │
└──────┬───────┘
       │
       │ 4. Validate & process
       │
       ▼
┌──────────────┐
│   Database   │
│  (MongoDB)   │
└──────┬───────┘
       │
       │ 5. Return updated data
       │
       ▼
┌──────────────┐
│   Response   │
│    (JSON)    │
└──────┬───────┘
       │
       │ 6. Success/error
       │
       ▼
┌──────────────┐
│   Frontend   │
│  - Toast     │
│  - Refetch   │
│  - Update UI │
└──────────────┘
```

## 🎉 Complete Feature Set

```
✅ Course Creation (existing)
✅ Chapter Management (NEW)
   ├─ ✅ Add chapter
   ├─ ✅ Edit chapter
   └─ ✅ Delete chapter

✅ Lecture Management (NEW)
   ├─ ✅ Add lecture
   ├─ ✅ Edit lecture
   ├─ ✅ Delete lecture
   └─ ✅ Set free preview

✅ UI/UX Features
   ├─ ✅ Toast notifications
   ├─ ✅ Loading states
   ├─ ✅ Confirmation dialogs
   ├─ ✅ Inline editing
   ├─ ✅ Modal forms
   ├─ ✅ Responsive design
   └─ ✅ Hover effects

✅ Security
   ├─ ✅ Authentication
   ├─ ✅ Authorization
   ├─ ✅ Role-based access
   └─ ✅ Ownership verification

✅ Data Integrity
   ├─ ✅ Auto-update enrollments
   ├─ ✅ Recalculate totals
   └─ ✅ Maintain consistency
```

---

**Status**: ✅ COMPLETE & READY TO USE
**Last Updated**: January 2026
