/**
 * Video Upload Controller
 * Handles storing interview video recordings
 */

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export const uploadInterviewVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No video file provided' });
    }

    const { candidateName, mobile } = req.body;

    if (!candidateName || !mobile) {
      return res.status(400).json({ 
        error: 'Candidate name and mobile number are required' 
      });
    }

    const videoPath = `/uploads/${req.file.filename}`;
    const fileSize = req.file.size;

    // Store video metadata
    const videoMetadata = {
      filename: req.file.filename,
      path: videoPath,
      candidateName,
      mobile,
      size: fileSize,
      uploadedAt: new Date().toISOString(),
      mimeType: req.file.mimetype,
    };

    console.log('✓ Video uploaded successfully:', videoMetadata);

    res.json({
      success: true,
      message: 'Video uploaded successfully',
      videoPath,
      metadata: videoMetadata,
    });
  } catch (error) {
    console.error('Video upload error:', error);
    res.status(500).json({
      error: 'Failed to upload video',
      details: error.message,
    });
  }
};

export default {
  uploadInterviewVideo,
};
