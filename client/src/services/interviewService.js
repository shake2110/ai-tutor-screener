import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

console.log('🔗 API Base URL:', API_BASE_URL)

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Save interview data to backend with files
 * @param {Object} data - Interview data
 * @param {Blob} videoFile - (Optional) Video file
 * @param {Blob} pdfFile - (Optional) PDF file
 * @returns {Promise} Response from backend
 */
export const saveInterview = async (data, videoFile = null, pdfFile = null) => {
  try {
    console.log('📤 Preparing interview data for backend...')

    const formData = new FormData()

    // Append form fields
    formData.append('name', data.name)
    formData.append('mobile', data.mobile)
    formData.append('email', data.email || '')
    formData.append('teachingField', data.teachingField)
    formData.append('yearsOfExperience', data.yearsOfExperience)
    formData.append('languagesKnown', data.languagesKnown || '')

    // Append JSON data as stringified fields
    formData.append('questions', JSON.stringify(data.questions || []))
    formData.append('scores', JSON.stringify(data.scores || {}))
    formData.append('strengths', JSON.stringify(data.strengths || []))
    formData.append('weaknesses', JSON.stringify(data.weaknesses || []))

    // Append optional fields
    formData.append('feedback', data.feedback || '')
    formData.append('duration', data.duration || 0)
    formData.append('notes', data.notes || '')

    // Append files if provided
    if (videoFile) {
      formData.append('videoFile', videoFile, `interview_${data.name}_video.webm`)
      console.log('✓ Video file attached')
    }

    if (pdfFile) {
      formData.append('pdfFile', pdfFile, `interview_${data.name}_report.pdf`)
      console.log('✓ PDF file attached')
    }

    // Send to backend
    console.log('📤 Sending interview data to backend...')
    const response = await apiClient.post('/interview/save', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    console.log('✓ Interview saved successfully')
    console.log('Response:', response.data)
    return response.data
  } catch (error) {
    console.error('✗ Error saving interview:', error.message)
    console.error('Status:', error.response?.status)
    console.error('Error Details:', error.response?.data)
    throw error
  }
}

/**
 * Get all interviews
 * @param {Object} options - Query options (page, limit, teachingField, status)
 * @returns {Promise} List of interviews
 */
export const getAllInterviews = async (options = {}) => {
  try {
    const { page = 1, limit = 10, teachingField, status } = options

    let url = '/interview?page=' + page + '&limit=' + limit

    if (teachingField) {
      url += '&teachingField=' + teachingField
    }
    if (status) {
      url += '&status=' + status
    }

    const response = await apiClient.get(url)
    return response.data
  } catch (error) {
    console.error('✗ Error fetching interviews:', error)
    throw error
  }
}

/**
 * Get single interview by ID
 * @param {string} id - Interview ID
 * @returns {Promise} Interview data
 */
export const getInterviewById = async (id) => {
  try {
    const response = await apiClient.get(`/interview/${id}`)
    return response.data
  } catch (error) {
    console.error('✗ Error fetching interview:', error)
    throw error
  }
}

/**
 * Update interview
 * @param {string} id - Interview ID
 * @param {Object} data - Updated data
 * @returns {Promise} Updated interview
 */
export const updateInterview = async (id, data) => {
  try {
    const formData = new FormData()

    // Append all fields
    Object.keys(data).forEach((key) => {
      if (typeof data[key] === 'object') {
        formData.append(key, JSON.stringify(data[key]))
      } else {
        formData.append(key, data[key] || '')
      }
    })

    const response = await apiClient.put(`/interview/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    return response.data
  } catch (error) {
    console.error('✗ Error updating interview:', error)
    throw error
  }
}

/**
 * Delete interview
 * @param {string} id - Interview ID
 * @returns {Promise} Response
 */
export const deleteInterview = async (id) => {
  try {
    const response = await apiClient.delete(`/interview/${id}`)
    return response.data
  } catch (error) {
    console.error('✗ Error deleting interview:', error)
    throw error
  }
}

/**
 * Get interview statistics
 * @returns {Promise} Statistics object
 */
export const getInterviewStats = async () => {
  try {
    const response = await apiClient.get('/interview/stats/dashboard')
    return response.data
  } catch (error) {
    console.error('✗ Error fetching stats:', error)
    throw error
  }
}

export default apiClient
