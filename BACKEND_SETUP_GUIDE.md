# Complete Backend System - Setup & API Documentation

## Overview

The AI Tutor Screener now has a complete backend system for storing interview data with MongoDB. All interview data, PDF reports, and optional video recordings are securely stored in the database.

---

## Prerequisites

### 1. **MongoDB Installation**

#### Option A: Local MongoDB (Recommended for Development)
```bash
# Windows
# Download from https://www.mongodb.com/try/download/community
# Run the installer and complete installation

# After installation, verify MongoDB is running:
mongo --version

# Start MongoDB (Windows):
net start MongoDB
# or using brew on Mac:
brew services start mongodb-community
```

#### Option B: MongoDB Atlas (Cloud - Recommended for Production)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster
4. Get connection string: `mongodb+srv://username:password@cluster.mongodb.net/ai-tutor-screener`
5. Update `.env` with `MONGODB_URI=<your-connection-string>`

### 2. **Node.js & npm**
```bash
# Already installed for backend development
node --version
npm --version
```

---

## Installation

### 1. Install Backend Dependencies

```bash
cd server
npm install mongoose
```

### 2. Environment Variables

**server/.env**
```
PORT=3000
NODE_ENV=development
OPENAI_API_KEY=your_key_here
MONGODB_URI=mongodb://localhost:27017/ai-tutor-screener
```

**client/.env**
```
REACT_APP_API_URL=http://localhost:3000/api
```

### 3. Directory Structure

The backend automatically creates these directories:
```
server/
├── config/
│   └── db.js                 # MongoDB connection
├── models/
│   └── Interview.js          # MongoDB schema
├── controllers/
│   └── interviewController.js # Business logic
├── middleware/
│   ├── fileUpload.js         # Multer configuration
│   └── ...
├── routes/
│   ├── interviewRoutes.js    # New routes for DB
│   └── index.js              # Route aggregator
├── uploads/
│   ├── videos/               # Video storage
│   └── reports/              # PDF storage
└── ...
```

---

## Database Schema

### Interview Collection

```javascript
{
  _id: ObjectId,
  
  // Candidate Information
  name: String,
  mobile: String,
  email: String,
  teachingField: String,
  yearsOfExperience: String,
  languagesKnown: String,
  
  // Interview Data
  questions: [
    {
      questionId: Number,
      question: String,
      answer: String,
      duration: Number
    }
  ],
  
  // Scores
  scores: {
    clarity: { score: Number, feedback: String },
    communication: { score: Number, feedback: String },
    subjectKnowledge: { score: Number, feedback: String },
    confidence: { score: Number, feedback: String },
    patience: { score: Number, feedback: String },
    fluency: { score: Number, feedback: String },
    simplicity: { score: Number, feedback: String },
    teachingAbility: { score: Number, feedback: String },
    overallScore: Number,
    finalVerdict: String
  },
  
  // Feedback
  strengths: [String],
  weaknesses: [String],
  recommendedFeedback: String,
  
  // File URLs
  videoUrl: String,      // /uploads/videos/filename.webm
  pdfUrl: String,        // /uploads/reports/filename.pdf
  
  // Metadata
  duration: Number,
  status: String,        // pending, completed, archived
  interviewerNotes: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## API Endpoints

### 1. Save Interview

**Endpoint:** `POST /api/interview/save`

**Description:** Save complete interview with files

**Request Body (multipart/form-data):**
```javascript
{
  // Candidate Info
  name: String,
  mobile: String,
  email: String,
  teachingField: String,
  yearsOfExperience: String,
  languagesKnown: String,
  
  // Stringified JSON
  questions: JSON.stringify([...]),
  scores: JSON.stringify({...}),
  strengths: JSON.stringify([...]),
  weaknesses: JSON.stringify([...]),
  
  // Optional
  feedback: String,
  duration: Number,
  notes: String,
  
  // Files (optional)
  videoFile: File,
  pdfFile: File
}
```

**Response:**
```javascript
{
  success: true,
  message: "Interview saved successfully",
  data: {
    _id: "interviewed_id",
    name: "John Doe",
    videoUrl: "/uploads/videos/...",
    pdfUrl: "/uploads/reports/...",
    createdAt: "2024-04-18T10:30:00Z",
    ...
  }
}
```

**Example (Frontend):**
```javascript
import { saveInterview } from './services/interviewService'

const interviewData = {
  name: 'John Doe',
  mobile: '+91-9876543210',
  teachingField: 'Mathematics',
  yearsOfExperience: '3',
  languagesKnown: 'English, Hindi',
  questions: [...],
  scores: {...},
  strengths: [...],
  weaknesses: [...]
}

const pdfBlob = await generatePDFBlob(reportData)
const response = await saveInterview(interviewData, null, pdfBlob)
```

---

### 2. Get All Interviews

**Endpoint:** `GET /api/interview`

**Query Parameters:**
- `page`: 1 (default)
- `limit`: 10 (default)
- `teachingField`: "Mathematics" (optional)
- `status`: "completed" (optional)

**Response:**
```javascript
{
  success: true,
  data: [{ interview 1 }, { interview 2 }, ...],
  pagination: {
    total: 50,
    page: 1,
    limit: 10,
    pages: 5
  }
}
```

**Example:**
```javascript
const { data, pagination } = await getAllInterviews({
  page: 1,
  limit: 20,
  teachingField: 'Mathematics'
})
```

---

### 3. Get Single Interview

**Endpoint:** `GET /api/interview/:id`

**Response:**
```javascript
{
  success: true,
  data: { /* full interview object */ }
}
```

**Example:**
```javascript
const interview = await getInterviewById('507f1f77bcf86cd799439011')
```

---

### 4. Update Interview

**Endpoint:** `PUT /api/interview/:id`

**Request Body:** Same as POST /api/interview/save

**Response:**
```javascript
{
  success: true,
  message: "Interview updated successfully",
  data: { /* updated interview */ }
}
```

---

### 5. Delete Interview

**Endpoint:** `DELETE /api/interview/:id`

**Response:**
```javascript
{
  success: true,
  message: "Interview deleted successfully"
}
```

**Note:** Also deletes associated video and PDF files

---

### 6. Get Statistics

**Endpoint:** `GET /api/interview/stats/dashboard`

**Response:**
```javascript
{
  success: true,
  data: {
    totalInterviews: 150,
    completedToday: 5,
    averageScore: 7.8,
    teachingFieldStats: [
      { _id: "Mathematics", count: 45, avgScore: 8.1 },
      { _id: "English", count: 30, avgScore: 7.5 },
      ...
    ]
  }
}
```

---

## Frontend Integration

### 1. Import Services

```javascript
import { 
  saveInterview, 
  getAllInterviews, 
  getInterviewById, 
  updateInterview, 
  deleteInterview,
  getInterviewStats 
} from './services/interviewService'
```

### 2. Complete Interview Flow

```javascript
const handleDownloadReport = async () => {
  try {
    // 1. Generate PDF
    const pdfBlob = await generatePDFBlob(reportData)
    
    // 2. Prepare interview data
    const interviewData = {
      name: candidateData.name,
      mobile: candidateData.mobile,
      teachingField: candidateData.teachingField,
      yearsOfExperience: candidateData.yearsOfExperience,
      questions: [...],
      scores: evaluation,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      feedback: evaluation.recommendedFeedback
    }
    
    // 3. Save to backend with PDF
    const response = await saveInterview(interviewData, null, pdfBlob)
    
    // 4. Trigger local PDF download
    const pdfResult = generateInterviewReportPDF(reportData)
    
    // 5. Show success
    alert('Interview saved! ID: ' + response.data._id)
  } catch (error) {
    console.error('Error:', error)
  }
}
```

---

## File Storage

### Video Files
- **Location:** `server/uploads/videos/`
- **URL:** `/uploads/videos/filename.webm`
- **Size Limit:** 500MB
- **Format:** WebM, MP4, MOV, AVI

### PDF Reports
- **Location:** `server/uploads/reports/`
- **URL:** `/uploads/reports/filename.pdf`
- **Size Limit:** 500MB
- **Generated:** Frontend jsPDF + Backend storage

### Automatic Directory Creation
```javascript
// Directories created automatically on server start:
server/
├── uploads/
│   ├── videos/
│   └── reports/
└── reports/ (legacy)
```

---

## Troubleshooting

### PDF Not Downloading

**Issue:** PDF is generated but not appearing in Downloads

**Solutions:**
1. Check browser console (F12) for errors
2. Verify API_URL in `.env` is correct
3. Check if backend is running (`http://localhost:3000`)
4. Look for CORS errors
5. Check browser download settings

**Debug Steps:**
```javascript
// Add this to App.jsx
console.log('API URL:', process.env.REACT_APP_API_URL)
console.log('PDF Blob Created:', pdfBlob.size, 'bytes')
```

---

### MongoDB Connection Error

**Issue:** `MongoServerError: connect ECONNREFUSED`

**Solutions:**
1. Start MongoDB:
   ```bash
   # Windows
   net start MongoDB
   
   # Mac
   brew services start mongodb-community
   ```

2. Check MongoDB running:
   ```bash
   mongo --eval "db.version()"
   ```

3. Verify `.env` MONGODB_URI is correct

---

### File Upload Failing

**Issue:** Files not saving to `uploads/` directory

**Solutions:**
1. Check directory permissions:
   ```bash
   ls -la server/uploads/
   chmod 755 server/uploads/
   ```

2. Verify `fileUpload.js` middleware is correct

3. Check server logs for specific error

---

## Running the Complete System

### Terminal 1: Start Backend
```bash
cd server
npm run dev
# Server runs on http://localhost:3000
# MongoDB connection logs show on startup
```

### Terminal 2: Start MongoDB (if local)
```bash
# Windows
net start MongoDB

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Terminal 3: Start Frontend
```bash
cd client
npm run dev
# Frontend runs on http://localhost:5173 (or shown in terminal)
```

### Test the System

1. **Complete an interview** → "Interview Complete" page
2. **Click Download Report** → PDF downloads locally
3. **Check console** → Shows backend save success
4. **Check MongoDB** → Interview data stored

```bash
# Verify in MongoDB:
mongo
use ai-tutor-screener
db.interviews.find()
db.interviews.countDocuments()
```

---

## Production Deployment

### 1. Use MongoDB Atlas Instead
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ai-tutor-screener
```

### 2. Set Environment
```
NODE_ENV=production
```

### 3. Deploy Frontend to Vercel/Netlify
```bash
# Set environment variable in deployment
REACT_APP_API_URL=https://your-backend.com/api
```

### 4. Deploy Backend to Heroku/Railway
```bash
# Heroku deployment with MongoDB Atlas
heroku config:set MONGODB_URI=mongodb+srv://...
git push heroku main
```

---

## Features Implemented

✅ MongoDB database integration  
✅ Interview data persistence  
✅ PDF report storage  
✅ Video file uploads (optional)  
✅ File serving with Express static  
✅ Automatic directory creation  
✅ Pagination & filtering  
✅ Statistics/dashboard API  
✅ Comprehensive error handling  
✅ Frontend service layer  
✅ Multi-file upload support  

---

## Next Steps

1. **Install MongoDB** locally or use Atlas
2. **Start all services** (backend, MongoDB, frontend)
3. **Complete an interview**
4. **Verify data in database:**
   ```bash
   mongo ai-tutor-screener
   db.interviews.find().pretty()
   ```
5. **Test all API endpoints** in Postman/Insomnia

---

## Support

For issues or questions:
1. Check browser console (F12) for errors
2. Review server logs
3. Verify `.env` configuration
4. Ensure MongoDB is running
5. Check file permissions on `uploads/` directory

---

**System Status:** ✅ Complete and Ready for Use
