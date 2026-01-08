# Image Upload Feature for Course Thumbnails

## Overview
This feature allows educators to upload images as course thumbnails instead of providing URLs. Images are stored on the server and served statically.

---

## Implementation Details

### Backend Changes

#### 1. **Multer Configuration** (`server/configs/multer.js`)
- Handles file upload processing
- Stores images in `server/uploads/thumbnails/`
- Generates unique filenames to prevent conflicts
- Validates file types (JPEG, JPG, PNG, GIF, WebP)
- Limits file size to 5MB

**Storage Strategy**:
```javascript
filename: nameWithoutExt-timestamp-randomnumber.ext
Example: course-thumbnail-1704758400000-123456789.jpg
```

**Security Features**:
- File type validation (only images)
- File size limit (5MB max)
- Unique filename generation prevents overwriting

#### 2. **Static File Serving** (`server/server.js`)
```javascript
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
```

- Makes uploaded files accessible via HTTP
- URL pattern: `http://localhost:4000/uploads/thumbnails/filename.jpg`

#### 3. **Upload Endpoint** (`server/routes/courseRoutes.js`)
```javascript
POST /api/courses/upload-thumbnail
```

**Request**:
- Type: `multipart/form-data`
- Field: `thumbnail` (file)
- Auth: Required (isAuthenticated middleware)

**Response**:
```json
{
  "success": true,
  "message": "Thumbnail uploaded successfully",
  "data": {
    "filename": "course-1704758400000-123456789.jpg",
    "url": "/uploads/thumbnails/course-1704758400000-123456789.jpg",
    "fullUrl": "http://localhost:4000/uploads/thumbnails/course-1704758400000-123456789.jpg"
  }
}
```

**Error Handling**:
- No file uploaded → 400 error
- Invalid file type → Multer error
- File too large → Multer error
- Server error → 500 error

---

### Frontend Changes

#### 1. **AddCourses Component Updates**

**New State Variables**:
```javascript
const [thumbnailFile, setThumbnailFile] = useState(null);
const [thumbnailPreview, setThumbnailPreview] = useState("");
const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
```

**File Selection Handler** (`handleThumbnailChange`):
1. Validates file type (image only)
2. Validates file size (max 5MB)
3. Creates preview using FileReader
4. Automatically uploads to server

**Upload Function** (`uploadThumbnail`):
1. Creates FormData with file
2. Sends POST request to `/courses/upload-thumbnail`
3. Updates `courseThumbnail` with full URL
4. Shows success/error toast notification

**UI Components**:
- File input (hidden, triggered by button)
- Upload button with icon
- Image preview with dimensions
- Remove button (X icon)
- Upload progress indicator
- Helper text with requirements

---

## File Structure

```
server/
├── uploads/
│   └── thumbnails/           # Uploaded course thumbnails
│       ├── course-1704758400000-123456789.jpg
│       └── ...
├── configs/
│   └── multer.js            # Multer configuration
├── routes/
│   └── courseRoutes.js      # Upload endpoint
└── server.js                # Static file serving

client/
└── src/
    └── pages/
        └── educator/
            └── AddCourses.jsx  # Image upload UI
```

---

## Usage Guide

### For Educators

#### 1. **Upload Thumbnail**:
```
1. Navigate to "Add Course" page
2. Click on "Click to upload thumbnail" area
3. Select image file from computer
4. Wait for upload to complete
5. Preview appears automatically
6. Continue filling other course details
```

#### 2. **Change Thumbnail**:
```
1. Click the X button on current preview
2. Click upload area again
3. Select new image
```

#### 3. **Supported Formats**:
- JPEG / JPG
- PNG
- GIF
- WebP

#### 4. **Requirements**:
- Max file size: 5MB
- Recommended dimensions: 1280x720px (16:9 ratio)
- Aspect ratio: 16:9 for best display

---

## API Integration

### Upload Thumbnail

**Endpoint**: `POST /api/courses/upload-thumbnail`

**Authentication**: Required (JWT token in cookie)

**Request**:
```javascript
const formData = new FormData();
formData.append('thumbnail', file);

const response = await api.post('/courses/upload-thumbnail', formData, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});
```

**Success Response** (200):
```json
{
  "success": true,
  "message": "Thumbnail uploaded successfully",
  "data": {
    "filename": "course-1704758400000-123456789.jpg",
    "url": "/uploads/thumbnails/course-1704758400000-123456789.jpg",
    "fullUrl": "http://localhost:4000/uploads/thumbnails/course-1704758400000-123456789.jpg"
  }
}
```

**Error Responses**:

400 - No file:
```json
{
  "success": false,
  "message": "No file uploaded"
}
```

400 - Invalid file type:
```json
{
  "success": false,
  "message": "Only image files are allowed (jpeg, jpg, png, gif, webp)"
}
```

413 - File too large:
```json
{
  "success": false,
  "message": "File size exceeds limit"
}
```

---

## Database Storage

The `courseThumbnail` field in the Course model stores the **full URL**:

```javascript
{
  courseThumbnail: "http://localhost:4000/uploads/thumbnails/course-1704758400000-123456789.jpg"
}
```

**Why store full URL?**
- Easy to display in frontend (just use the URL directly)
- Works with both uploaded images and external URLs
- No need to construct URLs in frontend

**Alternative** (relative path):
```javascript
{
  courseThumbnail: "/uploads/thumbnails/course-1704758400000-123456789.jpg"
}
```
Then construct full URL in frontend when needed.

---

## Display Thumbnails

### In Course Cards:
```jsx
<img src={course.courseThumbnail} alt={course.courseTitle} />
```

### In Course Details:
```jsx
<img 
  src={course.courseThumbnail} 
  alt={course.courseTitle}
  className="w-full h-64 object-cover rounded"
/>
```

### With Fallback:
```jsx
<img 
  src={course.courseThumbnail || '/default-thumbnail.jpg'} 
  alt={course.courseTitle}
  onError={(e) => {
    e.target.src = '/default-thumbnail.jpg';
  }}
/>
```

---

## Security Considerations

### ✅ Implemented:

1. **File Type Validation**: Only image files accepted
2. **File Size Limit**: Maximum 5MB per file
3. **Authentication Required**: Only logged-in educators can upload
4. **Unique Filenames**: Prevents overwriting existing files
5. **Path Sanitization**: Multer handles file path security

### 🔄 Future Enhancements:

1. **Image Optimization**: Resize/compress images automatically
2. **CDN Integration**: Use AWS S3 or Cloudinary for production
3. **Virus Scanning**: Scan uploaded files for malware
4. **Rate Limiting**: Prevent upload abuse
5. **File Deletion**: Delete old thumbnails when course is updated/deleted

---

## Production Deployment

### Environment Variables:

```env
# Backend
NODE_ENV=production
API_URL=https://your-api-domain.com
```

### Static File Serving Options:

#### Option 1: Server Static Files (Current)
- Pros: Simple setup
- Cons: Server handles file serving (not optimal)

#### Option 2: CDN (Recommended)
Use AWS S3, Cloudinary, or similar:

```javascript
// In multer config
import { S3Client } from "@aws-sdk/client-s3";
import multerS3 from "multer-s3";

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: process.env.S3_BUCKET,
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname });
    },
    key: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, `thumbnails/${uniqueSuffix}-${file.originalname}`);
    },
  }),
});
```

#### Option 3: Cloudinary
```javascript
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'course-thumbnails',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 1280, height: 720, crop: 'limit' }],
  },
});
```

---

## Testing

### Manual Testing:

#### Test 1: Successful Upload
1. ✅ Go to Add Course page
2. ✅ Click upload area
3. ✅ Select valid image (JPG, < 5MB)
4. ✅ Should see preview
5. ✅ Should see success toast
6. ✅ Check browser Network tab for 200 response

#### Test 2: Invalid File Type
1. ✅ Try to upload PDF or text file
2. ✅ Should see error message
3. ✅ No preview should appear

#### Test 3: File Too Large
1. ✅ Try to upload image > 5MB
2. ✅ Should see error message
3. ✅ Upload should fail

#### Test 4: Remove Thumbnail
1. ✅ Upload image
2. ✅ Click X button
3. ✅ Preview should disappear
4. ✅ Can upload new image

#### Test 5: Course Creation
1. ✅ Upload thumbnail
2. ✅ Fill other course details
3. ✅ Submit form
4. ✅ Course should be created with thumbnail URL
5. ✅ Thumbnail should display in course list

### API Testing (Postman/Thunder Client):

```http
POST http://localhost:4000/api/courses/upload-thumbnail
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: multipart/form-data

Body (form-data):
thumbnail: [Select file]
```

Expected Response:
```json
{
  "success": true,
  "data": {
    "url": "/uploads/thumbnails/...",
    "fullUrl": "http://localhost:4000/uploads/thumbnails/..."
  }
}
```

---

## Troubleshooting

### Issue 1: "No file uploaded" Error
**Cause**: FormData not set correctly
**Solution**: 
- Ensure field name is 'thumbnail'
- Verify Content-Type is multipart/form-data
- Check file is actually selected

### Issue 2: Image Not Displaying
**Cause**: URL incorrect or file not accessible
**Solution**:
- Check uploads folder exists: `server/uploads/thumbnails/`
- Verify static file serving is configured
- Check file permissions
- Try accessing URL directly in browser

### Issue 3: File Too Large
**Cause**: Image exceeds 5MB
**Solution**:
- Compress image before upload
- Use online tools (TinyPNG, Compressor.io)
- Or increase limit in multer config

### Issue 4: CORS Error
**Cause**: CORS not configured for file uploads
**Solution**:
- Verify CORS allows credentials
- Check origin matches frontend URL

### Issue 5: Upload Directory Not Found
**Cause**: Directory doesn't exist
**Solution**:
```bash
mkdir -p server/uploads/thumbnails
```

---

## Maintenance

### Clean Up Old Files:

Create a cleanup script to remove unused thumbnails:

```javascript
// server/scripts/cleanupThumbnails.js
import fs from 'fs';
import path from 'path';
import Course from '../models/Course.js';

async function cleanupThumbnails() {
  const thumbnailDir = path.join(__dirname, '../uploads/thumbnails');
  const files = fs.readdirSync(thumbnailDir);
  
  const courses = await Course.find({}, 'courseThumbnail');
  const usedFiles = courses.map(c => {
    const match = c.courseThumbnail.match(/thumbnails\/(.+)$/);
    return match ? match[1] : null;
  }).filter(Boolean);
  
  files.forEach(file => {
    if (!usedFiles.includes(file)) {
      fs.unlinkSync(path.join(thumbnailDir, file));
      console.log(`Deleted unused file: ${file}`);
    }
  });
}

cleanupThumbnails();
```

Run periodically:
```bash
node server/scripts/cleanupThumbnails.js
```

---

## Summary

### ✅ What Was Added:

1. **Backend**:
   - Multer configuration for file handling
   - Upload endpoint `/courses/upload-thumbnail`
   - Static file serving for `/uploads`
   - File validation and security

2. **Frontend**:
   - Image upload UI with drag-and-drop area
   - Preview functionality
   - Progress indicator
   - Remove/replace functionality
   - Validation and error handling

3. **Storage**:
   - Local file system storage
   - Unique filename generation
   - Directory structure

### ✅ What's Working:

- ✅ Upload images via form
- ✅ Preview images before submission
- ✅ Store images on server
- ✅ Generate unique filenames
- ✅ Validate file type and size
- ✅ Display thumbnails in course list
- ✅ Secure access (authentication required)

### 🔄 Future Improvements:

- Image optimization/resizing
- CDN integration for production
- Batch upload support
- Image cropping tool
- Progress bar during upload
- Thumbnail templates/presets

---

## Dependencies

**Backend**:
- `multer`: ^1.4.5-lts.1 (File upload handling)
- `express`: Already installed
- `path`: Node.js built-in
- `fs`: Node.js built-in

**Frontend**:
- `react-toastify`: Already installed (Notifications)
- `axios`: Already installed (API calls)

---

## Conclusion

The image upload feature is now fully implemented. Educators can easily upload course thumbnails without needing external hosting. The system is secure, validated, and ready for use.

For production deployment, consider integrating with a CDN service like AWS S3 or Cloudinary for better performance and scalability.
