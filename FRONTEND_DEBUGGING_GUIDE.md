# 🔍 Frontend Debugging Guide

## System Status ✅

| Component | Status | URL | Port |
|-----------|--------|-----|------|
| **Frontend** | ✅ Running | http://localhost:5173 | 5173 |
| **Backend API** | ✅ Running | http://localhost:5001/api | 5001 |
| **MongoDB** | ✅ Connected | MongoDB Atlas | Cloud |

---

## All Fixes Applied ✅

### 1. **Vite Environment Variables** ✅
- **Changed**: `REACT_APP_API_URL` → `VITE_API_URL`
- **File**: `client/.env`
- **Reason**: Vite doesn't support `process.env` - uses `import.meta.env` instead

```env
VITE_API_URL=http://localhost:5001/api
```

### 2. **Service Layer Updated** ✅
- **File**: `client/src/services/interviewService.js`
- **Change**: `process.env.REACT_APP_API_URL` → `import.meta.env.VITE_API_URL`
- **Added**: API URL logging on initialization

```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'
console.log('🔗 API Base URL:', API_BASE_URL)
```

### 3. **Vite Config Proxy** ✅
- **File**: `client/vite.config.js`
- **Updated**: Proxy from port 3000 → 5001

```javascript
proxy: {
  '/api': {
    target: 'http://localhost:5001',
    changeOrigin: true,
  }
}
```

### 4. **CORS Configuration Enhanced** ✅
- **File**: `server/server.js`
- **Added**: Explicit allow list including 5173 (frontend)
- **Methods**: GET, POST, PUT, DELETE, OPTIONS
- **Headers**: Content-Type, Authorization

```javascript
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5000', 'http://localhost:5001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
```

### 5. **Debug Logging Added** ✅
- **App.jsx**: Logs on component load
- **Service**: Enhanced error reporting with status codes
- **Console**: Clear visibility of API calls

```javascript
console.log('✅ App Component Loaded')
console.log('🔗 API URL:', import.meta.env.VITE_API_URL)
```

### 6. **Error Handling Improved** ✅
- **Service**: Captures response status and error details
- **Logging**: Shows full error object for debugging

```javascript
catch (error) {
  console.error('✗ Error saving interview:', error.message)
  console.error('Status:', error.response?.status)
  console.error('Error Details:', error.response?.data)
}
```

---

## 🧪 Testing Steps

### Step 1: Verify Backend is Running
```bash
curl http://localhost:5001/api/health
```
Expected response:
```json
{"status": "Server is running", "timestamp": "..."}
```

### Step 2: Open Frontend in Browser
1. Navigate to: http://localhost:5173
2. **Press F12** to open DevTools
3. Go to **Console** tab

### Step 3: Check Console Output
You should see:
```
🔗 API Base URL: http://localhost:5001/api
✅ App Component Loaded
🔗 API URL: http://localhost:5001/api
```

### Step 4: Click "Start Interview"
Watch console for logs:
```
📝 Candidate data received: {name: "...", ...}
```

### Step 5: Complete Candidate Form
Fill in all fields (Name, Mobile, Email, Teaching Field, etc.)

### Step 6: Complete Interview
Answer 10 questions from AI

### Step 7: Download Report
Click "Download PDF Report" and watch console:
```
═══ INTERVIEW REPORT GENERATION STARTED ═══
✓ Step 1: Data validation passed
✓ Step 2: Generating PDF...
✓ Step 3: Converting PDF to blob...
📤 Preparing interview data for backend...
📤 Sending interview data to backend...
✓ Interview saved successfully
```

---

## 🐛 Troubleshooting

### Issue: Blank Screen (App not rendering)

**Check 1 - Is index.html correct?**
```bash
# Should have: <div id="root"></div>
cat client/index.html | grep "root"
```

**Check 2 - Console Errors**
- Open DevTools (F12)
- Go to Console tab
- Look for RED errors
- Screenshot and note exact error message

**Check 3 - Network Errors**
- DevTools → Network tab
- Look for failed requests (status 404, 500, etc.)
- Check if API_BASE_URL is correct

**Check 4 - Is React Rendering?**
In Console, type:
```javascript
document.getElementById('root')
```
Should return: `<div id="root">...</div>` with content

---

### Issue: API Calls Failing

**Check 1 - CORS Error?**
Look for message like:
```
Cross-Origin Request Blocked: The Same Origin Policy disallows reading the remote resource...
```

**Solution**: Already fixed with CORS config in server.js

**Check 2 - API URL Wrong?**
In Console:
```javascript
import.meta.env.VITE_API_URL
```
Should return: `http://localhost:5001/api`

If shows `undefined`:
- Restart frontend: Stop npm and run `npm run dev` again
- Check `.env` file has `VITE_API_URL=...`

**Check 3 - Backend Not Running?**
In another terminal:
```bash
curl http://localhost:5001/health
```
If fails: Backend is down. Start it: `cd server ; npm run dev`

---

### Issue: Interview Data Not Saving

**Check 1 - MongoDB Connected?**
Look at backend console output:
```
✅ MongoDB Connected: cluster0.lha2inm.mongodb.net
```

If shows error:
- Check `.env` has correct `MONGODB_URI`
- Verify MongoDB Atlas IP whitelist

**Check 2 - PDF Generation Failing?**
In browser console:
```
✗ Error in handleDownloadReport: ...
```
Check error message for details

**Check 3 - Backend API Error?**
In browser console:
```
Status: 500
Error Details: {error: "..."}
```
Check backend server log for error messages

---

## 📊 Debug Commands

### Test Backend Health
```bash
curl http://localhost:5001/api/health
```

### Test Frontend Connection
```bash
# From browser console
fetch('http://localhost:5001/api/health').then(r => r.json()).then(d => console.log(d))
```

### Check Network Activity
DevTools → Network tab → Start interview → Watch network requests

### Check MongoDB
MongoDB Atlas → Collections → interviewDB.interviews → See saved records

---

## 🚀 Quick Fix Checklist

- [ ] Backend running on port 5001? ✓ Check: `npm run dev` in server dir
- [ ] Frontend running on port 5173? ✓ Check: `npm run dev` in client dir
- [ ] `.env` files correct? 
  - `server/.env`: Has `PORT=5001` and `MONGODB_URI`
  - `client/.env`: Has `VITE_API_URL=http://localhost:5001/api`
- [ ] DevTools console shows no RED errors
- [ ] API URL logs correctly: `🔗 API Base URL: http://localhost:5001/api`
- [ ] Can access http://localhost:5001/api/health from backend
- [ ] CORS not blocking (no origin errors in console)
- [ ] React loads (can see app, not blank)

---

## 📝 File Reference

### Configuration Files
- `server/.env` - Backend configuration
- `server/server.js` - Express app + CORS setup
- `server/config/db.js` - MongoDB connection
- `client/.env` - Frontend environment variables (**KEY FILE**)
- `client/vite.config.js` - Vite build config + proxy (**UPDATED**)

### Service Files
- `client/src/services/interviewService.js` - API communication (**UPDATED**)
- `client/src/App.jsx` - Main component (**UPDATED WITH DEBUG LOGS**)
- `client/src/main.jsx` - React entry point

### Page Components
- `client/src/pages/Home.jsx` - Landing page
- `client/src/pages/Candidate.jsx` - Candidate info form
- `client/src/pages/Interview.jsx` - Question display
- `client/src/pages/Results.jsx` - Score display

---

## 🎯 Next Steps After Fixing Blank Screen

1. **Complete Test Interview**
   - Start at Home page
   - Enter candidate details
   - Answer 10 questions
   - Download PDF

2. **Verify Data Persisted**
   - MongoDB Atlas: Check interviewDB.interviews collection
   - Should have new document with all candidate info

3. **Test API Endpoints** (Optional)
   ```bash
   # Get all interviews
   curl http://localhost:5001/api/interview
   
   # Get stats
   curl http://localhost:5001/api/interview/stats/dashboard
   ```

---

## 📞 Getting Help

If still blank screen after all fixes:
1. **Screenshot**: DevTools Console (show all logs)
2. **Screenshot**: Network tab (show failed requests)
3. **Check**: Exact error message in red
4. **Verify**: All files have updates applied
5. **Try**: Hard refresh `Ctrl + Shift + R`

---
