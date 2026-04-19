import express from 'express'
import {
  saveInterview,
  getAllInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
  getStats,
} from '../controllers/interviewController.js'
import { uploadFiles } from '../middleware/fileUpload.js'

const router = express.Router()

/**
 * Interview Routes
 */

// Save new interview with files (for multipart/form-data with video/pdf)
router.post('/interview/save', uploadFiles, saveInterview)

// Save new interview JSON only (no files) - direct from frontend
router.post('/interview/save-json', saveInterview)

// Get all interviews (with pagination and filters)
router.get('/interview', getAllInterviews)

// Get interview statistics
router.get('/interview/stats/dashboard', getStats)

// Get single interview
router.get('/interview/:id', getInterviewById)

// Update interview
router.put('/interview/:id', uploadFiles, updateInterview)

// Delete interview
router.delete('/interview/:id', deleteInterview)

export default router
