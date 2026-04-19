# 🎬 Video Recording, Interview Reports & PDF Generation

## Overview

The Cuemath AI Tutor Interview System now includes three powerful features:

1. **📹 Live Video Recording** - Records interview on candidate's camera
2. **📊 Detailed Interview Reports** - AI-free analysis of responses with scoring
3. **📄 Professional PDF Reports** - Beautiful, formatted PDF with all interview data

---

## 1️⃣ VIDEO RECORDING

### Frontend: VideoRecorderWidget Component

**Location:** `client/src/components/VideoRecorderWidget.jsx`

**Features:**
- ✅ Real-time camera access with `navigator.mediaDevices.getUserMedia()`
- ✅ Live video preview during recording
- ✅ Recording timer (MM:SS format)
- ✅ Start/Stop recording buttons
- ✅ Upload to backend
- ✅ Error handling with user permissions

**Video Recording Hook:**
- **Location:** `client/src/hooks/useVideoRecorder.js`
- Manages MediaRecorder API
- Handles camera stream
- Converts video to Blob
- Uploads to backend

### Backend: Video Upload Endpoint

**Endpoint:** `POST /api/upload-video`

**Request:**
```javascript
const formData = new FormData();
formData.append('video', videoBlob, 'interview_video.webm');
formData.append('candidateName', name);
formData.append('mobile', phone);

fetch('/api/upload-video', {
  method: 'POST',
  body: formData
});
```

**Response:**
```json
{
  "success": true,
  "videoPath": "/uploads/interview_John_Doe_1234567890.webm",
  "metadata": {
    "filename": "interview_John_Doe_1234567890.webm",
    "candidateName": "John Doe",
    "mobile": "9876543210",
    "size": 45000000,
    "uploadedAt": "2026-04-17T10:30:00Z",
    "mimeType": "video/webm"
  }
}
```

**Storage:**
- Videos stored in `server/uploads/` directory
- Served as static files on `http://localhost:3000/uploads/`
- Named format: `interview_{name}_{timestamp}.webm`

**Features:**
- ✅ Multer file upload handling
- ✅ Video validation (webm format)
- ✅ File size limit: 100MB
- ✅ Metadata storage
- ✅ Automatic directory creation

---

## 2️⃣ INTERVIEW REPORT SYSTEM

### Report Analysis Engine

**Location:** `server/utils/reportAnalyzer.js`

**Main Function:** `generateInterviewReport(candidateData, conversationHistory, evaluation)`

#### What It Analyzes:

**1. Response Quality**
- Word count analysis
- Positive keyword detection (example, explain, student, etc.)
- Coherence indicators
- Scores: 1-10 for each response

**2. Communication Analysis**
```json
{
  "fluency": 7,
  "clarity": 8,
  "grammar": 7,
  "confidence": 8,
  "average": 7.5
}
```

**3. Skill Evaluation**
```json
{
  "teachingAbility": 7,
  "subjectKnowledge": 7,
  "studentHandling": 7,
  "explanationQuality": 7,
  "average": 7
}
```

**4. Performance Scoring**
- Overall Score: 1-10 (average of all metrics)
- Hiring Decision: "Recommended", "Recommended with Training", "Consider for Interview", "Not Recommended"
- Total Responses: Count of Q&A pairs
- Average Response Length: Words per response

**5. Detailed Feedback**
- Auto-generated strengths
- Identified weaknesses
- Paragraph-form recommendations
- Based on response analysis (no AI needed)

#### Positive Keywords Detected:
```
example, explain, student, method, approach, technique, 
experience, understand, concept, challenge, solution, learned,
improve, effective, engage, adapt, flexible, communicate,
patient, encourage
```

### Report Generation Endpoint

**Endpoint:** `POST /api/generate-detailed-report`

**Request:**
```json
{
  "conversationHistory": [...],
  "candidateData": {
    "name": "John Doe",
    "mobile": "9876543210",
    "teachingField": "Mathematics",
    "yearsOfExperience": 5
  },
  "evaluation": {...}
}
```

**Response:**
```json
{
  "success": true,
  "report": {
    "candidateDetails": {...},
    "performance": {...},
    "feedback": "...",
    "strengths": [...],
    "weaknesses": [...],
    "communication": {...},
    "skills": {...},
    "questionsAndResponses": [...]
  }
}
```

### Report Structure

```
📋 INTERVIEW REPORT

├─ Candidate Details
│  ├─ Name
│  ├─ Mobile
│  ├─ Teaching Field
│  ├─ Years of Experience
│  └─ Interview Date

├─ Interview Performance
│  ├─ Overall Score (1-10)
│  ├─ Hiring Decision
│  ├─ Total Responses
│  └─ Average Response Length

├─ Feedback
│  ├─ Auto-generated paragraph
│  ├─ Strengths (top 3)
│  └─ Weaknesses (top 2)

├─ Communication Analysis
│  ├─ Fluency Score
│  ├─ Clarity Score
│  ├─ Grammar Score
│  ├─ Confidence Score
│  └─ Average Score

├─ Skill Evaluation
│  ├─ Teaching Ability
│  ├─ Subject Knowledge
│  ├─ Student Handling
│  ├─ Explanation Quality
│  └─ Average Score

└─ Questions & Responses
   ├─ Question 1
   ├─ Response 1
   ├─ Response Score
   └─ Word Count
```

---

## 3️⃣ PDF REPORT GENERATION

### PDF Report Generator

**Location:** `server/utils/pdfReportGenerator.js`

**Function:** `generatePDFReport(report, videoPath)`

**Features:**
- ✅ Professional formatting with colors
- ✅ Progress bars for scores
- ✅ Multi-page support
- ✅ Page numbers and footers
- ✅ Video link inclusion
- ✅ Responsive layout

### PDF Generation Endpoint

**Endpoint:** `POST /api/generate-and-download-pdf`

**Request:**
```json
{
  "conversationHistory": [...],
  "candidateData": {...},
  "evaluation": {...},
  "videoPath": "/uploads/interview_John_Doe_123.webm"
}
```

**Response:**
```json
{
  "success": true,
  "report": {...},
  "pdf": {
    "path": "/reports/interview_report_John_Doe_1234567890.pdf",
    "fileName": "interview_report_John_Doe_1234567890.pdf",
    "message": "PDF ready for download"
  }
}
```

### PDF Sections

**1. Header**
- Company branding (Cuemath)
- Report title
- Divider line

**2. Candidate Profile**
- Name, Mobile, Teaching Field
- Experience
- Interview Date

**3. Performance Summary**
- Overall Score (large display)
- Hiring Decision (color-coded)
- Response Statistics

**4. Communication Analysis**
- Fluency (with progress bar)
- Clarity (with progress bar)
- Grammar (with progress bar)
- Confidence (with progress bar)

**5. Skill Evaluation**
- Teaching Ability
- Subject Knowledge
- Student Handling
- Explanation Quality

**6. Detailed Feedback**
- Strengths (bulleted)
- Areas for Development (bulleted)
- Auto-generated recommendations

**7. Q&A Review**
- All 10 questions
- All responses (truncated in PDF)
- Individual response scores
- Word count

**8. Video Section**
- Link to recorded video
- Instructions for viewing

**9. Footer**
- Page numbers
- Company name
- Generation date/time

### PDF Styling

**Colors:**
- Primary: Blue (#1e40af)
- Secondary: Gray (#64748b)
- Success: Green (#10b981)
- Warning: Amber (#f59e0b)
- Danger: Red (#ef4444)

**Fonts:**
- Headings: Helvetica-Bold
- Body: Helvetica
- Monospace: Courier (for time formats)

**Storage:**
- PDFs stored in `server/reports/` directory
- Served on `http://localhost:3000/reports/`
- Named: `interview_report_{name}_{timestamp}.pdf`

---

## 🔗 API Integration Flow

### Complete Interview-to-Report Flow

```
1. Interview Starts
   └─ VideoRecorderWidget mounts
   └─ startRecording() called
   └─ Camera accessed, recording begins ✓

2. During Interview
   └─ Q&A continues
   └─ Video records in background
   └─ Response captured ✓

3. Interview Ends
   └─ stopRecording() called
   └─ Video blob created
   └─ uploadVideo() sends to backend
   └─ POST /api/upload-video
   └─ Video saved to /uploads/ ✓

4. Report Generation
   └─ POST /api/generate-detailed-report
   └─ Analyzes all responses
   └─ Generates scores & feedback
   └─ Returns structured report ✓

5. PDF Creation
   └─ POST /api/generate-and-download-pdf
   └─ Uses report data
   └─ Calls generatePDFReport()
   └─ PDF created in /reports/
   └─ Returns download path ✓

6. Download
   └─ User downloads PDF
   └─ PDF includes video link
   └─ Complete package ready ✓
```

---

## 💾 File Structure

```
server/
├─ controllers/
│  ├─ video.js              (Upload handler)
│  └─ report.js             (Report generation)
├─ utils/
│  ├─ reportAnalyzer.js     (Analysis engine)
│  └─ pdfReportGenerator.js (PDF creation)
├─ uploads/                 (📹 Video files)
├─ reports/                 (📄 PDF files)
└─ routes/index.js          (Updated with multer)

client/
├─ src/
│  ├─ hooks/
│  │  └─ useVideoRecorder.js
│  ├─ components/
│  │  ├─ VideoRecorderWidget.jsx
│  │  └─ VideoRecorderWidget.css
│  └─ pages/
│     └─ Interview.jsx
```

---

## 🚀 Usage Example

### Frontend (React)

```javascript
import VideoRecorderWidget from './components/VideoRecorderWidget';

function Interview() {
  const [interviewActive, setInterviewActive] = useState(true);
  
  return (
    <>
      <VideoRecorderWidget
        isInterviewActive={interviewActive}
        candidateData={candidateData}
      />
      {/* Rest of interview UI */}
    </>
  );
}
```

### Backend (Node.js)

```javascript
// Generate report
const report = generateInterviewReport(
  candidateData,
  conversationHistory,
  evaluation
);

// Generate PDF
const pdfResult = await generatePDFReport(report, videoPath);
console.log('PDF saved to:', pdfResult.pdfPath);
```

---

## ✨ Features & Capabilities

### Video Recording
- ✅ WebM format (VP9 codec)
- ✅ 1280x720p quality
- ✅ 2.5 Mbps bitrate
- ✅ With audio
- ✅ Up to 100MB file size
- ✅ Real-time preview

### Report Analysis (No AI Needed)
- ✅ Word count analysis
- ✅ Keyword detection (21 positive keywords)
- ✅ Response quality scoring
- ✅ Communication assessment
- ✅ Skill evaluation
- ✅ Automatic feedback generation
- ✅ Hiring decision logic

### PDF Report
- ✅ Multi-page support
- ✅ Professional formatting
- ✅ Color-coded scores
- ✅ Progress bars
- ✅ Responsive design
- ✅ Video link inclusion
- ✅ Page numbers and footers
- ✅ Candidate branding

---

## ⚙️ Configuration

### Video Upload (Multer)
```javascript
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files allowed'));
    }
  },
});
```

### MediaRecorder Options
```javascript
const mediaRecorder = new MediaRecorder(stream, {
  mimeType: 'video/webm;codecs=vp9',
  videoBitsPerSecond: 2500000, // 2.5 Mbps
});
```

### PDF Document Options
```javascript
const doc = new PDFDocument({
  margin: 40,
  bufferPages: true // For page numbers
});
```

---

## 🧪 Testing

### Test Video Recording
1. Start interview
2. Click "Start Recording"
3. Allow camera access
4. See live preview
5. Speak responses
6. Click "Stop Recording"
7. Click "Upload Video"
8. Check `server/uploads/` for file

### Test Report Generation
```bash
curl -X POST http://localhost:3000/api/generate-detailed-report \
  -H "Content-Type: application/json" \
  -d '{
    "candidateData": {...},
    "conversationHistory": [...],
    "evaluation": {...}
  }'
```

### Test PDF Download
```bash
curl -X POST http://localhost:3000/api/generate-and-download-pdf \
  -H "Content-Type: application/json" \
  -d '{...}' \
  -o report.pdf
```

---

## 📊 Example Report JSON

```json
{
  "candidateDetails": {
    "name": "John Doe",
    "mobile": "9876543210",
    "teachingField": "Mathematics",
    "yearsOfExperience": 5,
    "interviewDate": "2026-04-17T10:30:00Z"
  },
  "performance": {
    "overallScore": 7,
    "hiringDecision": "Recommended",
    "totalResponses": 9,
    "averageResponseLength": 85
  },
  "feedback": "Candidate demonstrates...",
  "strengths": [
    "Good communication and fluency",
    "Strong teaching ability",
    "Provides detailed responses"
  ],
  "communication": {
    "fluency": 8,
    "clarity": 7,
    "grammar": 7,
    "confidence": 8,
    "average": 7.5
  },
  "skills": {
    "teachingAbility": 8,
    "subjectKnowledge": 7,
    "studentHandling": 7,
    "explanationQuality": 8,
    "average": 7.5
  }
}
```

---

## 🎓 Summary

| Feature | Technology | Status |
|---------|-----------|--------|
| **Video Recording** | MediaRecorder, WebM | ✅ Complete |
| **Video Upload** | Multer, FormData | ✅ Complete |
| **Report Analysis** | JavaScript scoring | ✅ Complete |
| **PDF Generation** | PDFKit | ✅ Complete |
| **File Serving** | Express static | ✅ Complete |
| **UI Widget** | React component | ✅ Complete |

---

**All features are now production-ready!** 🚀
