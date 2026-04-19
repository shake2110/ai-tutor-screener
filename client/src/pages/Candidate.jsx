import React, { useState, useRef } from 'react'
import './Candidate.css'

function Candidate({ onContinue }) {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    yearsOfExperience: '',
    teachingField: '',
    languagesKnown: '',
  })

  const [uploadedFile, setUploadedFile] = useState(null)
  const [isFormValid, setIsFormValid] = useState(false)
  const fileInputRef = useRef(null)

  // Teaching field options
  const teachingFields = [
    'Below 1st Class',
    '1 to 5 Class',
    '6 to 10',
    '11 and 12',
    'B.Tech',
    'BSc',
    'BCom',
    'Medical',
    'JEE',
    'Other',
  ]

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    validateForm({ ...formData, [name]: value })
  }

  // Validate form
  const validateForm = (data) => {
    const isValid =
      data.name.trim() !== '' &&
      data.mobile.trim() !== '' &&
      data.mobile.length >= 10 &&
      data.yearsOfExperience !== '' &&
      data.teachingField !== '' &&
      data.languagesKnown.trim() !== ''

    setIsFormValid(isValid)
  }

  // Handle file upload (optional, just store)
  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setUploadedFile(file)
    }
  }

  // Handle start interview
  const handleStartInterview = () => {
    if (!isFormValid) {
      alert('Please fill in all required fields correctly')
      return
    }

    // Pass candidate data to parent
    onContinue(formData, uploadedFile)
  }

  return (
    <div className="candidate-container">
      <div className="candidate-card">
        <h1>Candidate Profile</h1>
        <p className="subtitle">Please fill in your information to begin the interview</p>

        <form className="candidate-form">
          {/* Name */}
          <div className="form-group">
            <label htmlFor="name">
              Full Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter your full name"
              className="form-input"
            />
          </div>

          {/* Mobile */}
          <div className="form-group">
            <label htmlFor="mobile">
              Mobile Number <span className="required">*</span>
            </label>
            <input
              type="tel"
              id="mobile"
              name="mobile"
              value={formData.mobile}
              onChange={handleInputChange}
              placeholder="Enter your mobile number"
              className="form-input"
              maxLength="10"
              pattern="[0-9]{10}"
            />
            {formData.mobile && formData.mobile.length !== 10 && (
              <span className="error">Mobile number must be 10 digits</span>
            )}
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter your email address"
              className="form-input"
            />
          </div>

          {/* Years of Experience */}
          <div className="form-group">
            <label htmlFor="yearsOfExperience">
              Years of Teaching Experience <span className="required">*</span>
            </label>
            <input
              type="number"
              id="yearsOfExperience"
              name="yearsOfExperience"
              value={formData.yearsOfExperience}
              onChange={handleInputChange}
              placeholder="e.g., 2"
              className="form-input"
              min="0"
              max="60"
            />
          </div>

          {/* Teaching Field */}
          <div className="form-group">
            <label htmlFor="teachingField">
              Teaching Field <span className="required">*</span>
            </label>
            <select
              id="teachingField"
              name="teachingField"
              value={formData.teachingField}
              onChange={handleInputChange}
              className="form-input"
            >
              <option value="">-- Select Teaching Field --</option>
              {teachingFields.map((field) => (
                <option key={field} value={field}>
                  {field}
                </option>
              ))}
            </select>
          </div>

          {/* Languages Known */}
          <div className="form-group">
            <label htmlFor="languagesKnown">
              Languages Known <span className="required">*</span>
            </label>
            <input
              type="text"
              id="languagesKnown"
              name="languagesKnown"
              value={formData.languagesKnown}
              onChange={handleInputChange}
              placeholder="e.g., English, Hindi, Marathi"
              className="form-input"
            />
          </div>

          {/* Resume Upload (Optional) */}
          <div className="form-group">
            <label htmlFor="resume">Resume (Optional)</label>
            <div className="file-upload">
              <input
                type="file"
                id="resume"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.txt"
                className="file-input"
              />
              <label htmlFor="resume" className="file-label">
                <span className="upload-icon">📄</span>
                <span className="upload-text">
                  {uploadedFile ? uploadedFile.name : 'Click to upload resume'}
                </span>
              </label>
            </div>
            <p className="file-info">Supported formats: PDF, DOC, DOCX, TXT</p>
          </div>

          {/* Form validation message */}
          {formData.name &&
            formData.mobile &&
            formData.yearsOfExperience &&
            formData.teachingField &&
            formData.languagesKnown && (
              <div className="form-valid">✓ All required fields completed</div>
            )}

          {/* Start Interview Button */}
          <button
            type="button"
            className={`start-button ${isFormValid ? 'enabled' : 'disabled'}`}
            onClick={handleStartInterview}
            disabled={!isFormValid}
          >
            Start Interview
          </button>
        </form>

        {/* Info box */}
        <div className="info-box">
          <h3>Interview Details</h3>
          <ul>
            <li>Duration: Approximately 15-20 minutes</li>
            <li>Format: AI-powered conversational interview</li>
            <li>Questions: 10 adaptive questions</li>
            <li>Requirements: Microphone and stable internet connection</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Candidate
