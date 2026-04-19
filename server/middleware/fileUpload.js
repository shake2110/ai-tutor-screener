import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const serverDir = path.join(__dirname, '..')

// Create upload directories if they don't exist
const videosDir = path.join(serverDir, 'uploads', 'videos')
const pdfDir = path.join(serverDir, 'uploads', 'reports')

;[videosDir, pdfDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
    console.log(`✓ Created directory: ${dir}`)
  }
})

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadDir = videosDir

    // Determine destination based on file type
    if (file.fieldname === 'pdfFile' || file.mimetype === 'application/pdf') {
      uploadDir = pdfDir
    } else if (
      file.fieldname === 'videoFile' ||
      file.mimetype.startsWith('video/')
    ) {
      uploadDir = videosDir
    }

    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const timestamp = Date.now()
    const originalName = path.parse(file.originalname).name.replace(/\s+/g, '_')
    const ext = path.extname(file.originalname)

    const filename = `${originalName}_${timestamp}${ext}`
    cb(null, filename)
  },
})

// File filter
const fileFilter = (req, file, cb) => {
  // Allowed MIME types
  const allowedMimes = {
    video: [
      'video/mp4',
      'video/webm',
      'video/mpeg',
      'video/quicktime',
      'video/x-msvideo',
    ],
    pdf: ['application/pdf'],
  }

  if (file.fieldname === 'pdfFile' && allowedMimes.pdf.includes(file.mimetype)) {
    cb(null, true)
  } else if (
    file.fieldname === 'videoFile' &&
    allowedMimes.video.includes(file.mimetype)
  ) {
    cb(null, true)
  } else if (
    file.fieldname === 'videoFile' &&
    !file.mimetype.startsWith('video/')
  ) {
    cb(new Error('Only video files are allowed for video upload'))
  } else if (file.fieldname === 'pdfFile' && file.mimetype !== 'application/pdf') {
    cb(new Error('Only PDF files are allowed for PDF upload'))
  } else {
    cb(null, true)
  }
}

// Create multer instance
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB max file size
  },
})

// Middleware to handle single or multiple file uploads
export const uploadVideo = upload.single('videoFile')
export const uploadPDF = upload.single('pdfFile')
export const uploadFiles = upload.fields([
  { name: 'videoFile', maxCount: 1 },
  { name: 'pdfFile', maxCount: 1 },
])

// Utility function to construct file URLs
export const getFileUrl = (filename, type = 'video') => {
  if (!filename) return null
  if (type === 'pdf') {
    return `/uploads/reports/${filename}`
  }
  return `/uploads/videos/${filename}`
}

// Utility function to delete files
export const deleteFile = (filepath) => {
  const fullPath = path.join(serverDir, 'uploads', filepath.replace('/uploads/', ''))
  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath)
      console.log(`✓ Deleted file: ${fullPath}`)
      return true
    }
  } catch (error) {
    console.error(`✗ Error deleting file: ${error.message}`)
  }
  return false
}
