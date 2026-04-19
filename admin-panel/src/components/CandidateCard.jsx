import React from 'react'
import '../styles/CandidateCard.css'

function CandidateCard({ candidate, onClick }) {
  const getOverallScore = () => {
    return candidate?.overallScore ?? candidate?.scores?.overallScore ?? candidate?.scores?.overall ?? 0
  }

  const overallScore = getOverallScore()

  const getScoreColor = (score) => {
    if (score >= 80) return '#4caf50'
    if (score >= 60) return '#ff9800'
    return '#f44336'
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="candidate-card" onClick={onClick}>
      <div className="card-header">
        <div className="candidate-avatar">{candidate.name.charAt(0).toUpperCase()}</div>
        <div className="candidate-score">
          <div
            className="score-circle"
            style={{ borderColor: getScoreColor(overallScore) }}
          >
            <span className="score-value">{overallScore}</span>
            <span className="score-unit">%</span>
          </div>
        </div>
      </div>

      <div className="card-content">
        <h3 className="candidate-name">{candidate.name}</h3>

        <div className="candidate-info">
          <div className="info-row">
            <span className="info-label">📱 Mobile:</span>
            <span className="info-value">{candidate.mobile}</span>
          </div>

          <div className="info-row">
            <span className="info-label">📧 Email:</span>
            <span className="info-value">{candidate.email || 'N/A'}</span>
          </div>

          <div className="info-row">
            <span className="info-label">📚 Field:</span>
            <span className="info-value">{candidate.teachingField}</span>
          </div>

          <div className="info-row">
            <span className="info-label">⏱️ Experience:</span>
            <span className="info-value">{candidate.yearsOfExperience} years</span>
          </div>
        </div>

        <div className="card-meta">
          <span className="meta-date">📅 {formatDate(candidate.createdAt)}</span>
          {candidate.questions && candidate.questions.length > 0 && (
            <span className="meta-questions">💬 {candidate.questions.length} answers</span>
          )}
          <span className={`meta-result ${candidate.result === 'Selected' ? 'selected' : 'rejected'}`}>
            {candidate.result === 'Selected' ? '✅ Selected' : '❌ Rejected'}
          </span>
        </div>
      </div>

      <div className="card-footer">
        <button className="view-details-btn">View Details →</button>
      </div>
    </div>
  )
}

export default CandidateCard
