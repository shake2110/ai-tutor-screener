import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import multer from 'multer'
import Interview from './models/Interview.js'
import routes from './routes/index.js'
import connectDB from './config/db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env') })

const app = express()
const PORT = parseInt(process.env.PORT) || 5001

// Connect to MongoDB
connectDB().then(() => {
  console.log('🎉 Database ready for operations')
}).catch((error) => {
  console.error('❌ Database connection failed:', error.message)
  console.log('⚠️ Server will continue but database operations may fail')
  console.log('🔧 To fix:')
  console.log('   1. For MongoDB Atlas: Add your IP to whitelist')
  console.log('   2. For local MongoDB: Install and start MongoDB service')
})

// Ensure required directories exist
const uploadsDir = path.join(__dirname, 'uploads')
const reportsDir = path.join(__dirname, 'reports')
const uploadReportsDir = path.join(__dirname, 'uploads', 'reports')

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
  console.log('✓ Created uploads directory')
}
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true })
  console.log('✓ Created reports directory')
}
if (!fs.existsSync(uploadReportsDir)) {
  fs.mkdirSync(uploadReportsDir, { recursive: true })
  console.log('✓ Created uploads/reports directory')
}

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:5177', 'http://localhost:5178', 'http://localhost:3000', 'http://localhost:5000', 'http://localhost:5001', 'http://localhost:5002'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// Serve static files from uploads and reports directories
app.use('/api/uploads', express.static(uploadsDir))
app.use('/api/reports', express.static(reportsDir))

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Backend running 🚀',
    api: 'http://localhost:' + PORT + '/api',
    health: 'http://localhost:' + PORT + '/health'
  })
})

// API endpoint
app.get('/api', (req, res) => {
  res.json({ message: 'API working ✅', version: '1.0.0' })
})

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() })
})

// Simplified interview save route for JSON payloads
app.post("/api/interview/save", async (req, res) => {
  try {
    console.log("DATA RECEIVED:", req.body);

    // Backend safety - handle malformed answers array
    if (!req.body.answers || !Array.isArray(req.body.answers)) {
      req.body.answers = [{ answer: "No Response" }];
    }

    // Ensure answers are objects with answer property and questionId
    req.body.answers = req.body.answers.map((ans, index) => {
      if (typeof ans === 'string') {
        return { questionId: index + 1, answer: ans, hasResponse: ans.trim() !== "" };
      }
      if (!ans || typeof ans !== 'object' || !ans.answer) {
        return { questionId: index + 1, answer: "No Response", hasResponse: false };
      }
      if (!ans.questionId) {
        ans.questionId = index + 1;
      }
      if (ans.hasResponse === undefined) {
        ans.hasResponse = ans.answer && ans.answer.trim() !== "";
      }
      return ans;
    });

    // Ensure questions are properly formatted
    if (!req.body.questions || !Array.isArray(req.body.questions)) {
      req.body.questions = [];
    }

    const interview = new Interview(req.body);

    await interview.save();

    console.log("SAVED SUCCESSFULLY");

    res.json({
      success: true,
      data: interview
    });

  } catch (error) {
    console.error("SAVE ERROR:", error);
    res.status(500).json({ error: error.message });
  }
});

// Configure multer for video uploads
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const name = req.body.name || 'candidate';
    const mobile = req.body.mobile || 'unknown';
    cb(null, `interview_${name}_${mobile}_${timestamp}.webm`);
  }
});

const upload = multer({
  storage: videoStorage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

// Video upload route
app.post("/api/upload-video", upload.single("video"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No video file uploaded" });
    }

    const videoUrl = `/api/uploads/${req.file.filename}`;

    console.log(`✓ Video uploaded: ${req.file.filename}`);

    res.json({
      success: true,
      videoUrl,
      filename: req.file.filename
    });
  } catch (error) {
    console.error("Video upload error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Routes
app.use('/api', routes)

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Internal server error' })
})

// Auto-incrementing port finder
function startServer(portToTry, maxRetries = 5) {
  const server = app.listen(portToTry, () => {
    console.log(`✅ Server running on http://localhost:${portToTry}`)
    console.log(`✅ API available at http://localhost:${portToTry}/api`)
    console.log(`✅ MongoDB Connected: ${process.env.MONGODB_URI?.split('@')[1]?.split('?')[0] || 'connecting...'}`)
    console.log(`\n📝 Tip: Update client/.env REACT_APP_API_URL to: http://localhost:${portToTry}/api`)
  })

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      if (maxRetries > 0) {
        const nextPort = portToTry + 1
        console.warn(`⚠️  Port ${portToTry} is in use. Trying port ${nextPort}...`)
        startServer(nextPort, maxRetries - 1)
      } else {
        console.error(`\n❌ ERROR: Could not find an available port (tried ${portToTry - 5} to ${portToTry})`)
        console.error(`\n🔧 Manual fixes:`)
        console.error(`   Windows - Stop process using a port:`)
        console.error(`   netstat -ano | findstr :XXXX     (where XXXX is the port)`)
        console.error(`   taskkill /PID <pid> /F\n`)
        console.error(`   Or change PORT in .env and restart\n`)
        process.exit(1)
      }
    } else {
      throw err
    }
  })
}

// Start server with auto-incrementing port
startServer(PORT)
