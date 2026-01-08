# Fix: 404 Error on Upload Thumbnail Endpoint

## Problem
Getting 404 error when trying to upload thumbnail:
```
Failed to load resource: the server responded with a status of 404 (Not Found)
/api/courses/upload-thumbnail
```

## Root Cause
The server needs to be restarted to pick up the new routes and multer configuration.

## Solution

### Step 1: Stop the Server
If your server is running, stop it:
- Press `Ctrl + C` in the terminal running the server

### Step 2: Verify Setup
Run the verification script:
```bash
cd server
./test-setup.sh
```

Should show all ✅ checks passed.

### Step 3: Restart the Server
```bash
cd server
npm start
```

Or for development with auto-restart:
```bash
npm install -g nodemon
nodemon server.js
```

### Step 4: Test the Endpoint

#### Option 1: Browser Test
Open in browser:
```
http://localhost:4000/api/courses/test
```

Should return:
```json
{"message": "Course routes are working!"}
```

#### Option 2: cURL Test
```bash
curl http://localhost:4000/api/courses/test
```

#### Option 3: Frontend Test
1. Login as educator
2. Go to Add Course page
3. Try uploading an image
4. Check browser console for logs

---

## Verification Checklist

After restarting server, verify:

✅ Server starts without errors
```bash
✅ Server running on http://localhost:4000
✅ MongoDB connected successfully
```

✅ Test route works
```bash
curl http://localhost:4000/api/courses/test
# Should return: {"message": "Course routes are working!"}
```

✅ Static files served
```bash
curl http://localhost:4000/uploads/thumbnails/
# Should return directory listing or 403 (both OK)
```

✅ Upload endpoint exists (will return 401 without auth)
```bash
curl -X POST http://localhost:4000/api/courses/upload-thumbnail
# Should return: {"success": false, "message": "Please login to access this resource"}
```

---

## Debug Steps (If Still Not Working)

### 1. Check Server Logs
When you upload, you should see in server console:
```
Upload thumbnail endpoint hit
File received: Yes/No
File saved as: filename.jpg
```

### 2. Check Route Registration
Add this to server.js temporarily after routes:
```javascript
app._router.stack.forEach(function(r){
  if (r.route && r.route.path){
    console.log(r.route.path)
  }
})
```

Should show `/api/courses/upload-thumbnail` in the list.

### 3. Check CORS
In browser console, if you see CORS error:
- Verify server CORS origin is `http://localhost:5173`
- Verify client is running on port 5173

### 4. Check Authentication
If getting 401 error:
- User is logged in (check localStorage for 'user')
- Cookie is present (check DevTools → Application → Cookies)
- Token is valid (not expired)

### 5. Check Network Tab
In browser DevTools → Network:
- Request URL should be: `http://localhost:4000/api/courses/upload-thumbnail`
- Request Method: POST
- Content-Type: multipart/form-data
- Status: Should be 200, not 404

---

## Common Issues

### Issue 1: Still Getting 404
**Cause**: Old server still running or wrong port
**Fix**: 
```bash
# Kill all node processes
pkill -f node

# Or find and kill specific process
lsof -ti:4000 | xargs kill -9

# Restart server
npm start
```

### Issue 2: "Cannot POST /api/courses/upload-thumbnail"
**Cause**: Route not registered
**Fix**: Check if multer import has errors
```bash
node -e "import('./routes/courseRoutes.js').then(() => console.log('OK')).catch(console.error)"
```

### Issue 3: "MulterError: Unexpected field"
**Cause**: Field name mismatch
**Fix**: Ensure frontend sends 'thumbnail' field:
```javascript
formData.append('thumbnail', file); // Must be 'thumbnail'
```

### Issue 4: File Not Uploading But No Error
**Cause**: Multer middleware not processing
**Fix**: Check file type and size limits
- Max size: 5MB
- Types: JPEG, PNG, GIF, WebP only

---

## Quick Test Command

Test everything at once:
```bash
# 1. Test basic endpoint
curl http://localhost:4000/

# 2. Test course routes
curl http://localhost:4000/api/courses/test

# 3. Test upload endpoint (should return 401)
curl -X POST http://localhost:4000/api/courses/upload-thumbnail

# 4. Test static files
curl http://localhost:4000/uploads/
```

All should return responses (not 404).

---

## What Was Added/Modified

### New Files:
1. ✅ `server/configs/multer.js` - Multer configuration
2. ✅ `server/uploads/thumbnails/` - Storage directory
3. ✅ `server/test-setup.sh` - Setup verification script

### Modified Files:
1. ✅ `server/server.js` - Added static file serving
2. ✅ `server/routes/courseRoutes.js` - Added upload endpoint + debug route
3. ✅ `client/src/pages/educator/AddCourses.jsx` - Added upload UI

### Debug Features Added:
1. ✅ Console logs in upload endpoint
2. ✅ Test route at `/api/courses/test`
3. ✅ Better error messages

---

## Final Steps

1. **Stop the current server** (Ctrl+C)
2. **Clear terminal** (optional): `clear`
3. **Restart server**: `npm start`
4. **Check logs**: Should see "Server running" message
5. **Test in browser**: Try uploading image in Add Course page
6. **Check console**: Should see upload logs

---

## Expected Behavior After Fix

### Server Console:
```
✅ Server running on http://localhost:4000
✅ MongoDB connected successfully

[When you upload:]
Upload thumbnail endpoint hit
File received: Yes
File saved as: course-1704758400000-123456789.jpg
```

### Browser Console:
```
[When you upload:]
POST http://localhost:4000/api/courses/upload-thumbnail 200 OK
Thumbnail uploaded successfully!
```

### Frontend:
- Image preview appears
- Success toast notification shows
- No errors in console

---

## If Problem Persists

1. **Check package.json scripts**:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

2. **Reinstall dependencies**:
```bash
rm -rf node_modules package-lock.json
npm install
```

3. **Check Node version**:
```bash
node --version
# Should be v14+ for ES modules
```

4. **Check for syntax errors**:
```bash
npm run start
# Look for any error messages
```

---

## Summary

The issue is that **the server needs to be restarted** after adding the new upload route and multer configuration.

**Quick Fix**: 
```bash
# In server directory
Ctrl+C          # Stop server
npm start       # Restart server
```

Then try uploading again!
