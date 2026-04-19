import React, { useState, useEffect } from 'react'
import './Results.css'

function Results({ candidateData, evaluation, conversationHistory, onDownloadReport }) {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'
  const [isDownloading, setIsDownloading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(null)

  const metricsOrder = [
    { key: 'clarity', label: 'Clarity' },
    { key: 'simplicity', label: 'Simplicity' },
    { key: 'communication', label: 'Communication' },
    { key: 'patience', label: 'Patience' },
    { key: 'subjectKnowledge', label: 'Subject Knowledge' },
    { key: 'confidence', label: 'Confidence' },
    { key: 'fluency', label: 'Fluency' },
    { key: 'teachingAbility', label: 'Teaching Ability' },
  ]

  const getScoreColor = (score) => {
    if (score >= 8) return '#27ae60'
    if (score >= 6) return '#f39c12'
    return '#e74c3c'
  }

  const getScoreGrade = (score) => {
    if (score >= 9) return 'A'
    if (score >= 8) return 'B'
    if (score >= 6) return 'C'
    if (score >= 4) return 'D'
    return 'F'
  }

  useEffect(() => {
    const saveInterviewData = async () => {
      if (saved || !candidateData || !evaluation || conversationHistory.length === 0) {
        return
      }

      const interviewData = {
        name: candidateData.name,
        mobile: candidateData.mobile,
        email: candidateData.email || '',
        teachingField: candidateData.teachingField,
        yearsOfExperience: candidateData.yearsOfExperience,
        languagesKnown: candidateData.languagesKnown,
        questions: conversationHistory.map((msg, idx) => ({
          questionId: Math.ceil((idx + 1) / 2),
          question: msg.role === 'assistant' ? msg.content : '',
          answer: msg.role === 'user' ? msg.content : '',
        })),
        answers: conversationHistory
          .filter((msg) => msg.role === 'user')
          .map((msg) => msg.content),
        scores: evaluation,
        strengths: evaluation.strengths || [],
        weaknesses: evaluation.weaknesses || [],
        recommendedFeedback: evaluation.recommendedFeedback || '',
        duration: 30,
        status: 'completed',
      }

      try {
        console.log('SENDING DATA:', interviewData)

        const response = await fetch(`${API_URL}/interview/save-json`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(interviewData),
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const result = await response.json()
        console.log('DATA RECEIVED:', result)

        if (result.success) {
          console.log('DATA SAVED SUCCESSFULLY')
          setSaved(true)
        } else {
          throw new Error(result.message || 'Save failed')
        }
      } catch (error) {
        console.error('SAVE ERROR:', error)
        setSaveError(error.message)
      }
    }

    saveInterviewData()
  }, [candidateData, conversationHistory, evaluation, saved])

  const downloadReport = () => {
    console.log('📥 Download button clicked')
    setIsDownloading(true)
    try {
      console.log('Calling onDownloadReport...')
      onDownloadReport()
      console.log('✓ onDownloadReport completed')
    } catch (error) {
      console.error('Error in downloadReport:', error)
      alert('Failed to download report. Check console for details.')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="results-container">
      <div className="results-header">
        <h1>Interview Assessment Results</h1>
        <p className="results-subtitle">Professional Tutor Screener Evaluation</p>
      </div>

      {/* Save Status Banner */}
      {saved && (
        <div className="save-status-banner success">
          <span>✅ Interview data saved successfully to database</span>
        </div>
      )}
      {saveError && (
        <div className="save-status-banner error">
          <span>⚠️ Save error: {saveError}</span>
        </div>
      )}

      <div className="results-content">
        {/* Candidate Info */}
        <div className="candidate-summary">
          <div className="summary-item">
            <strong>Candidate:</strong> {candidateData.name}
          </div>
          <div className="summary-item">
            <strong>Teaching Field:</strong> {candidateData.teachingField}
          </div>
          <div className="summary-item">
            <strong>Experience:</strong> {candidateData.yearsOfExperience} years
          </div>
          <div className="summary-item">
            <strong>Interview Date:</strong> {new Date().toLocaleDateString('en-IN')}
          </div>
        </div>

        {/* Overall Score */}
        <div className="overall-score-section">
          <div className="overall-score-card">
            <div className="score-number" style={{ color: getScoreColor(evaluation.overallScore) }}>
              {evaluation.overallScore}
              <span className="score-max">/10</span>
            </div>
            <div className="score-grade">
              Grade: <span className="grade-letter">{getScoreGrade(evaluation.overallScore)}</span>
            </div>
            <div
              className="verdict-badge"
              style={{
                backgroundColor:
                  evaluation.finalVerdict === 'Recommended' ? '#27ae60' : '#e74c3c',
              }}
            >
              {evaluation.finalVerdict}
            </div>
          </div>
        </div>

        {/* Evaluation Metrics */}
        <div className="metrics-section">
          <h2>Detailed Evaluation Metrics</h2>
          <div className="metrics-grid">
            {metricsOrder.map(({ key, label }) => {
              const metric = evaluation[key]
              return (
                <div key={key} className="metric-card">
                  <div className="metric-header">
                    <h3>{label}</h3>
                    <div
                      className="metric-score"
                      style={{ color: getScoreColor(metric.score) }}
                    >
                      {metric.score}/10
                    </div>
                  </div>
                  <div className="metric-bar">
                    <div
                      className="metric-fill"
                      style={{
                        width: `${(metric.score / 10) * 100}%`,
                        backgroundColor: getScoreColor(metric.score),
                      }}
                    ></div>
                  </div>
                  <p className="metric-feedback">{metric.feedback}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="assessment-section">
          <div className="strengths-box">
            <h2>Strengths</h2>
            <ul className="assessment-list strengths-list">
              {evaluation.strengths.map((strength, idx) => (
                <li key={idx}>
                  <span className="list-icon">✓</span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>

          <div className="weaknesses-box">
            <h2>Areas for Improvement</h2>
            <ul className="assessment-list weaknesses-list">
              {evaluation.weaknesses.map((weakness, idx) => (
                <li key={idx}>
                  <span className="list-icon">→</span>
                  {weakness}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Feedback */}
        <div className="feedback-section">
          <h2>Evaluator Feedback</h2>
          <div className="feedback-box">
            <p>{evaluation.recommendedFeedback}</p>
          </div>
        </div>

        {/* Interview Transcript */}
        <div className="transcript-section">
          <h2>Interview Transcript</h2>
          <div className="transcript-box">
            {conversationHistory.map((message, idx) => (
              <div key={idx} className={`transcript-message ${message.role}`}>
                <div className="message-role">
                  {message.role === 'assistant' ? '👤 Interviewer' : '👨‍💼 Candidate'}
                </div>
                <div className="message-content">{message.content}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button
            className="download-button"
            onClick={downloadReport}
            disabled={isDownloading}
          >
            {isDownloading ? '⏳ Generating PDF...' : '📥 Download PDF Report'}
          </button>
          <button className="home-button" onClick={() => window.location.reload()}>
            🏠 Back to Home
          </button>
        </div>
      </div>
    </div>
  )
}

export default Results
