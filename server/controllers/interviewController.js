import Interview from '../models/Interview.js'
import { getFileUrl, deleteFile } from '../middleware/fileUpload.js'

/**
 * @desc Save interview data with files
 * @route POST /api/interview/save
 * @access Public
 */
export const saveInterview = async (req, res) => {
  try {
    console.log('═══ INTERVIEW SAVE STARTED ═══')
    console.log('📝 Request headers:', req.headers['content-type'])
    console.log('📝 REQUEST BODY:', JSON.stringify(req.body, null, 2))
    console.log('📝 Request files:', req.files ? Object.keys(req.files) : 'No files')

    const {
      name,
      mobile,
      email,
      teachingField,
      yearsOfExperience,
      languagesKnown,
      questions,
      answers,
      scores,
      strengths,
      weaknesses,
      feedback,
      duration,
      notes,
      status,
    } = req.body

    // Validation
    if (!name || !mobile || !teachingField || !scores) {
      console.log('❌ Validation failed: Missing required fields')
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, mobile, teachingField, scores',
      })
    }

    console.log('✓ Validation passed')

    // Parse stringified JSON fields if necessary
    let parsedScores = scores
    let parsedQuestions = questions
    let parsedAnswers = answers || []
    let parsedStrengths = strengths || []
    let parsedWeaknesses = weaknesses || []

    // Handle string JSON data
    if (typeof scores === 'string') {
      parsedScores = JSON.parse(scores)
    }
    if (typeof questions === 'string') {
      parsedQuestions = JSON.parse(questions)
    }
    if (typeof answers === 'string') {
      parsedAnswers = JSON.parse(answers)
    }
    if (typeof strengths === 'string') {
      parsedStrengths = JSON.parse(strengths)
    }
    if (typeof weaknesses === 'string') {
      parsedWeaknesses = JSON.parse(weaknesses)
    }

    if (parsedScores && typeof parsedScores === 'object') {
      parsedScores.overall = parsedScores.overall ?? parsedScores.overallScore
    }

    // Prepare interview data
    const interviewData = {
      name: name.trim(),
      mobile: mobile.trim(),
      email: email ? email.trim() : null,
      teachingField: teachingField.trim(),
      yearsOfExperience: yearsOfExperience?.toString(),
      languagesKnown: languagesKnown?.toString(),
      questions: parsedQuestions || [],
      answers: parsedAnswers || [],
      scores: parsedScores,
      strengths: parsedStrengths,
      weaknesses: parsedWeaknesses,
      recommendedFeedback: feedback || '',
      duration: parseInt(duration) || 0,
      status: status || 'completed',
      interviewerNotes: notes || '',
    }

    // Add file URLs if files were uploaded
    if (req.files) {
      if (req.files.videoFile) {
        interviewData.videoUrl = getFileUrl(req.files.videoFile[0].filename, 'video')
        console.log('✓ Video uploaded:', interviewData.videoUrl)
      }
      if (req.files.pdfFile) {
        interviewData.pdfUrl = getFileUrl(req.files.pdfFile[0].filename, 'pdf')
        console.log('✓ PDF uploaded:', interviewData.pdfUrl)
      }
    }

    console.log('📝 PREPARED DATA:', JSON.stringify(interviewData, null, 2))

    // Create interview record
    const interview = new Interview(interviewData)
    console.log('✓ Interview instance created')
    
    await interview.save()

    console.log('✅ INTERVIEW SAVED SUCCESSFULLY:', interview._id)
    console.log('═══ INTERVIEW SAVE COMPLETE ═══')

    res.status(201).json({
      success: true,
      message: 'Interview saved successfully',
      data: interview,
    })
  } catch (error) {
    console.error('❌ SAVE ERROR:', error.message)
    console.error('Stack:', error.stack)
    res.status(500).json({
      success: false,
      message: 'Failed to save interview',
      error: error.message,
    })
  }
}

/**
 * @desc Get all interviews with filtering and pagination
 * @route GET /api/interview
 * @access Public
 */
export const getAllInterviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, teachingField, status } = req.query

    // Build filter
    const filter = {}
    if (teachingField) {
      filter.teachingField = teachingField
    }
    if (status) {
      filter.status = status
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit)

    // Get total count
    const total = await Interview.countDocuments(filter)

    // Fetch interviews
    const interviews = await Interview.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))

    res.status(200).json({
      success: true,
      data: interviews,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    })
  } catch (error) {
    console.error('✗ Error fetching interviews:', error.message)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch interviews',
      error: error.message,
    })
  }
}

/**
 * @desc Get single interview by ID
 * @route GET /api/interview/:id
 * @access Public
 */
export const getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id)

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      })
    }

    res.status(200).json({
      success: true,
      data: interview,
    })
  } catch (error) {
    console.error('✗ Error fetching interview:', error.message)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch interview',
      error: error.message,
    })
  }
}

/**
 * @desc Update interview
 * @route PUT /api/interview/:id
 * @access Public
 */
export const updateInterview = async (req, res) => {
  try {
    let updateData = { ...req.body }

    // Handle JSON string fields
    if (typeof req.body.scores === 'string') {
      updateData.scores = JSON.parse(req.body.scores)
    }
    if (typeof req.body.questions === 'string') {
      updateData.questions = JSON.parse(req.body.questions)
    }

    // Add file URLs if files were uploaded
    if (req.files) {
      if (req.files.videoFile) {
        updateData.videoUrl = getFileUrl(req.files.videoFile[0].filename, 'video')
      }
      if (req.files.pdfFile) {
        updateData.pdfUrl = getFileUrl(req.files.pdfFile[0].filename, 'pdf')
      }
    }

    const interview = await Interview.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      })
    }

    res.status(200).json({
      success: true,
      message: 'Interview updated successfully',
      data: interview,
    })
  } catch (error) {
    console.error('✗ Error updating interview:', error.message)
    res.status(500).json({
      success: false,
      message: 'Failed to update interview',
      error: error.message,
    })
  }
}

/**
 * @desc Delete interview with files
 * @route DELETE /api/interview/:id
 * @access Public
 */
export const deleteInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id)

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found',
      })
    }

    // Delete associated files
    if (interview.videoUrl) {
      deleteFile(interview.videoUrl)
    }
    if (interview.pdfUrl) {
      deleteFile(interview.pdfUrl)
    }

    // Delete interview record
    await Interview.findByIdAndDelete(req.params.id)

    res.status(200).json({
      success: true,
      message: 'Interview deleted successfully',
    })
  } catch (error) {
    console.error('✗ Error deleting interview:', error.message)
    res.status(500).json({
      success: false,
      message: 'Failed to delete interview',
      error: error.message,
    })
  }
}

/**
 * @desc Get interview statistics
 * @route GET /api/interview/stats/dashboard
 * @access Public
 */
export const getStats = async (req, res) => {
  try {
    const totalInterviews = await Interview.countDocuments()

    const stats = {
      totalInterviews,
      completedToday: await Interview.countDocuments({
        createdAt: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
          $lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      }),
      averageScore: await getAverageScore(),
      teachingFieldStats: await getTechingFieldStats(),
    }

    res.status(200).json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error('✗ Error fetching stats:', error.message)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message,
    })
  }
}

/**
 * Helper function to get average score
 */
async function getAverageScore() {
  try {
    const result = await Interview.aggregate([
      {
        $group: {
          _id: null,
          avgScore: { $avg: '$scores.overallScore' },
        },
      },
    ])
    return result[0]?.avgScore || 0
  } catch (error) {
    return 0
  }
}

/**
 * Helper function to get teaching field statistics
 */
async function getTechingFieldStats() {
  try {
    const result = await Interview.aggregate([
      {
        $group: {
          _id: '$teachingField',
          count: { $sum: 1 },
          avgScore: { $avg: '$scores.overallScore' },
        },
      },
      {
        $sort: { count: -1 },
      },
    ])
    return result
  } catch (error) {
    return []
  }
}
