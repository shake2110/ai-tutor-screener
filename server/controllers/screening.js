// Screening Controller
// Handles AI tutor screening logic

export const getStatus = (req, res) => {
  res.json({
    status: 'ready',
    service: 'AI Tutor Screener',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  })
}

export const screenCandidate = (req, res) => {
  try {
    const { name, email, experience } = req.body

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' })
    }

    // Placeholder screening logic
    const screeningScore = Math.random() * 100
    const result = {
      id: Date.now().toString(),
      name,
      email,
      experience: experience || 'Not specified',
      score: screeningScore.toFixed(2),
      recommendation: screeningScore > 70 ? 'Approved' : 'Needs Review',
      timestamp: new Date().toISOString()
    }

    res.status(201).json(result)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}

export const getResults = (req, res) => {
  try {
    const { id } = req.params

    // Placeholder: retrieve results
    res.json({
      id,
      name: 'Sample Candidate',
      email: 'sample@example.com',
      score: 85.5,
      recommendation: 'Approved',
      details: {
        teaching_experience: 5,
        subject_expertise: 'Mathematics',
        communication_skills: 9,
        engagement_level: 8
      },
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}
