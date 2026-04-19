import express from 'express'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import * as screeningController from '../controllers/screening.js'
import * as resumeController from '../controllers/resume.js'
import * as interviewController from '../controllers/interview.js'
import * as evaluationController from '../controllers/evaluation.js'
import * as pdfController from '../controllers/pdf.js'
import * as videoController from '../controllers/video.js'
import * as reportController from '../controllers/report.js'
import interviewRoutes from './interviewRoutes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Configure multer for video upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = path.join(__dirname, '../uploads')
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now()
    const candidateName = req.body.candidateName?.replace(/\s+/g, '_') || 'candidate'
    cb(null, `interview_${candidateName}_${timestamp}.webm`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    // Accept video files
    if (file.mimetype.startsWith('video/')) {
      cb(null, true)
    } else {
      cb(new Error('Only video files are allowed'))
    }
  },
})

const router = express.Router()

// Screening endpoints
router.get('/status', screeningController.getStatus)
router.post('/screen', screeningController.screenCandidate)
router.get('/results/:id', screeningController.getResults)

// Resume parsing endpoint
router.post('/parse-resume', resumeController.parseResume)

// Interview endpoints (10-question professional flow)
router.post('/initialize-interview', interviewController.initializeInterview)
router.post('/next-question', interviewController.processResponse)
router.post('/end-interview', interviewController.endInterview)

// Evaluation endpoints
router.post('/evaluate-interview', evaluationController.evaluateCandidateInterview)

// PDF report generation endpoint
router.post('/generate-report', pdfController.generateReport)

// Video upload endpoint
router.post('/upload-video', upload.single('video'), videoController.uploadInterviewVideo)

// Report generation endpoints
router.post('/generate-detailed-report', reportController.generateDetailedReport)
router.post('/generate-and-download-pdf', reportController.generateAndDownloadPDF)

// MongoDB Interview Management Routes
router.use(interviewRoutes)

export default router

