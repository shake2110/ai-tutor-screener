# Quick Start - Backend System

## 🚀 Get Running in 5 Minutes

### Step 1: Install MongoDB

**Windows:**
```bash
# Download from mongodb.com/try/download/community
# Run installer, complete setup
# Verify: mongo --version
```

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install mongoose
```

### Step 3: Start MongoDB (if not already running)

```bash
# Windows
net start MongoDB

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Step 4: Start Backend Server

```bash
cd server
npm run dev
# ✓ Server running on http://localhost:3000
# ✓ MongoDB Connected: localhost
```

### Step 5: Start Frontend

```bash
cd client
npm run dev
# ✓ Frontend running on http://localhost:5173
```

### Step 6: Test the System

1. Open browser → `http://localhost:5173`
2. Complete interview
3. Click "Download PDF Report"
4. Check:
   - ✓ PDF downloaded to Downloads folder
   - ✓ Backend console shows save success
   - ✓ Data in MongoDB

### Verify in MongoDB

```bash
# Open new terminal
mongo
use ai-tutor-screener
db.interviews.find()
```

---

## 📁 What Was Added

### Backend Files

```
server/
├── config/db.js                         # MongoDB connection
├── models/Interview.js                  # Database schema
├── controllers/interviewController.js   # Save/get/update/delete logic
├── middleware/fileUpload.js             # File upload handling
├── routes/interviewRoutes.js            # API endpoints
└── .env                                 # Updated with MONGODB_URI
```

### Frontend Files

```
client/
├── services/interviewService.js         # API communication
├── utils/pdfBlobGenerator.js            # PDF to blob conversion
├── .env                                 # API URL configuration
└── src/App.jsx                          # Updated with backend save
```

---

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/interview/save` | Save interview with files |
| GET | `/api/interview` | Get all interviews |
| GET | `/api/interview/:id` | Get single interview |
| PUT | `/api/interview/:id` | Update interview |
| DELETE | `/api/interview/:id` | Delete interview |
| GET | `/api/interview/stats/dashboard` | Get statistics |

---

## 📊 Data Flow

```
Browser (React App)
    ↓
generateInterviewReportPDF()  [Local Download]
    ↓
generatePDFBlob()
    ↓
saveInterview(data, null, pdfBlob)  [Frontend Service]
    ↓
HTTP POST /api/interview/save  [Multipart Form Data]
    ↓
Node.js Backend
    ↓
Multer [File Upload] → server/uploads/reports/
    ↓
MongoDB [Save Interview Doc + File URL]
    ↓
Response with _id & URLs
    ↓
✓ PDF in Downloads folder
✓ Data in MongoDB
✓ URL in interview document
```

---

## 🐛 Troubleshooting

### "Cannot POST /api/interview/save"

**Fix:**
1. Verify backend is running: `http://localhost:3000/health`
2. Check CORS is enabled (it is by default)
3. Restart backend server

### "MongoDB connection failed"

**Fix:**
```bash
# Start MongoDB
mongo --version  # Should work

# Then start backend
npm run dev
```

### "Connection refused: localhost:3000"

**Fix:**
1. Backend not running
2. Wrong port in `.env`
3. Port already in use

```bash
# Find what's using port 3000
# Windows: netstat -ano | findstr :3000
# Mac/Linux: lsof -i :3000
# Kill and restart
```

### "PDF not downloading"

**Fix:**
1. Open browser console (F12)
2. Check for errors
3. Verify `.env` REACT_APP_API_URL is set
4. Check server logs for "PDF saved"

---

## 📝 Example Usage

### After Interview Completes:

```javascript
// Automatically saves when user clicks "Download Report"

// 1. PDF generated & downloaded locally
// 2. Interview data sent to backend
// 3. PDF stored in server/uploads/reports/
// 4. Interview document created in MongoDB with:

{
  _id: ObjectId("..."),
  name: "John Doe",
  mobile: "+91-9876543210",
  teachingField: "Mathematics",
  scores: {
    clarity: { score: 8, feedback: "..." },
    ... (7 more metrics)
  },
  pdfUrl: "/uploads/reports/interview_john_doe_1713427200000.pdf",
  videoUrl: null,  // optional
  createdAt: "2024-04-18T10:30:00Z",
  ... (more fields)
}
```

---

## ✨ Features

✅ **Complete Data Storage** - All candidate info, responses, scores  
✅ **PDF Storage** - Every report saved with unique URL  
✅ **Video Support** - Optional webm/mp4 recording storage  
✅ **File Serving** - Direct access via API URLs  
✅ **Statistics** - Dashboard with counts & averages  
✅ **Pagination** - Handle large datasets efficiently  
✅ **Error Handling** - Specific error messages for debugging  
✅ **CORS Enabled** - Frontend can communicate with backend  
✅ **Automatic Dirs** - Uploads folder auto-created  

---

## 📚 Full Documentation

See `BACKEND_SETUP_GUIDE.md` for:
- Detailed API documentation
- Production deployment
- Advanced configuration
- Troubleshooting guide

---

## ✅ Checklist

- [ ] MongoDB installed and running
- [ ] `npm install mongoose` completed
- [ ] `.env` files configured
- [ ] Backend server running on `localhost:3000`
- [ ] Frontend running on `localhost:5173`
- [ ] Complete test interview
- [ ] PDF downloaded to Downloads folder
- [ ] Data visible in MongoDB

**You're all set! 🎉**

---

## 💡 Next Steps

1. **Monitor Statistics Dashboard**
   - Track total interviews, averages per field
   - Use `/api/interview/stats/dashboard`

2. **Create Admin Dashboard**
   - List all interviews
   - Search by candidate name/field
   - Download reports

3. **Add Video Recording**
   - Record interview using getUserMedia API
   - Send with `saveInterview(data, videoBlob, pdfBlob)`

4. **Deploy to Production**
   - MongoDB Atlas for database
   - Vercel/Netlify for frontend
   - Railway/Heroku for backend

---

Questions? Check the browser console or server logs for detailed error messages!
