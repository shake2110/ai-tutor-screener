import React, { useState } from 'react'
import './CandidateDetail.css'

function CandidateDetail({ candidate, onBack }) {
  const API_URL = import.meta.env.VITE_API_URL.replace('/api', '')
  const [activeTab, setActiveTab] = useState('scores')

  const getScoreColor = (score) => {
    if (score >= 80) return '#4caf50'
    if (score >= 60) return '#ff9800'
    return '#f44336'
  }

  const ScoreBar = ({ label, score }) => (
    <div className="score-bar-item">
      <div className="score-label">{label}</div>
      <div className="score-bar">
        <div 
          className="score-fill"
          style={{ 
            width: `${score}%`,
            backgroundColor: getScoreColor(score)
          }}
        ></div>
      </div>
      <div className="score-number">{score}%</div>
    </div>
  )

  return (
    <div className="candidate-detail">
      {/* Header */}
      <div className="detail-header">
        <button className="back-btn" onClick={onBack}>← Back to List</button>
        <h1>{candidate.name}</h1>
        <div className="detail-badges">
          <span className="badge badge-field">📚 {candidate.teachingField}</span>
          <span className="badge badge-overall">
            ⭐ Overall: {candidate.scores?.overall || 0}%
          </span>
        </div>
      </div>

      {/* Candidate Info Card */}
      <div className="detail-info-card">
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Mobile</span>
            <span className="info-value">{candidate.mobile}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Email</span>
            <span className="info-value">{candidate.email || 'N/A'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Experience</span>
            <span className="info-value">{candidate.yearsOfExperience} years</span>
          </div>
          <div className="info-item">
            <span className="info-label">Languages</span>
            <span className="info-value">{candidate.languagesKnown || 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="detail-tabs">
        <button 
          className={`tab-btn ${activeTab === 'scores' ? 'active' : ''}`}
          onClick={() => setActiveTab('scores')}
        >
          📊 Scores
        </button>
        <button 
          className={`tab-btn ${activeTab === 'answers' ? 'active' : ''}`}
          onClick={() => setActiveTab('answers')}
        >
          💬 Q&A
        </button>
        <button 
          className={`tab-btn ${activeTab === 'feedback' ? 'active' : ''}`}
          onClick={() => setActiveTab('feedback')}
        >
          📝 Feedback
        </button>
        <button 
          className={`tab-btn ${activeTab === 'media' ? 'active' : ''}`}
          onClick={() => setActiveTab('media')}
        >
          🎥 Media
        </button>
      </div>

      {/* Tab Content */}
      <div className="detail-content">
        {/* Scores Tab */}
        {activeTab === 'scores' && (
          <div className="tab-pane">
            <h2>Evaluation Scores</h2>
            <div className="scores-container">
              {candidate.scores && (
                <>
                  <ScoreBar label="Clarity of Thought" score={candidate.scores.clarity?.score || 0} />
                  <ScoreBar label="Communication" score={candidate.scores.communication?.score || 0} />
                  <ScoreBar label="Teaching Ability" score={candidate.scores.teaching?.score || 0} />
                  <ScoreBar label="Confidence" score={candidate.scores.confidence?.score || 0} />
                  <ScoreBar label="Subject Knowledge" score={candidate.scores.knowledge?.score || 0} />
                  <ScoreBar label="Engagement" score={candidate.scores.engagement?.score || 0} />
                </>
              )}
            </div>

            {/* Feedback for each score */}
            <div className="feedback-section">
              <h3>Score Feedback</h3>
              <div className="feedback-grid">
                {candidate.scores && Object.entries(candidate.scores).map(([key, value]) => (
                  value.feedback && (
                    <div key={key} className="feedback-item">
                      <h4>{key.charAt(0).toUpperCase() + key.slice(1)}</h4>
                      <p>{value.feedback}</p>
                    </div>
                  )
                ))}
              </div>
            </div>

            {/* Strengths and Weaknesses */}
            <div className="strengths-weaknesses">
              <div className="strengths">
                <h3>✅ Strengths</h3>
                <ul>
                  {candidate.strengths && candidate.strengths.length > 0 ? (
                    candidate.strengths.map((strength, idx) => (
                      <li key={idx}>{strength}</li>
                    ))
                  ) : (
                    <li>No strengths recorded</li>
                  )}
                </ul>
              </div>
              
              <div className="weaknesses">
                <h3>❌ Weaknesses</h3>
                <ul>
                  {candidate.weaknesses && candidate.weaknesses.length > 0 ? (
                    candidate.weaknesses.map((weakness, idx) => (
                      <li key={idx}>{weakness}</li>
                    ))
                  ) : (
                    <li>No weaknesses recorded</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Q&A Tab */}
        {activeTab === 'answers' && (
          <div className="tab-pane">
            <h2>Interview Q&A</h2>
            <div className="qa-container">
              {candidate.questions && candidate.questions.length > 0 ? (
                candidate.questions.map((qa, idx) => (
                  <div key={idx} className="qa-item">
                    <div className="question">
                      <span className="question-number">Q{idx + 1}</span>
                      <p className="question-text">{qa.question}</p>
                    </div>
                    <div className="answer">
                      <span className="answer-label">Answer:</span>
                      <p className="answer-text">{qa.answer}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-data">No questions recorded</p>
              )}
            </div>
          </div>
        )}

        {/* Feedback Tab */}
        {activeTab === 'feedback' && (
          <div className="tab-pane">
            <h2>Overall Feedback</h2>
            <div className="feedback-card">
              {candidate.feedback ? (
                <p>{candidate.feedback}</p>
              ) : (
                <p className="no-data">No feedback available</p>
              )}
            </div>
          </div>
        )}

        {/* Media Tab */}
        {activeTab === 'media' && (
          <div className="tab-pane">
            <h2>Interview Media</h2>
            
            {/* Video Player */}
            {candidate.videoUrl && (
              <div className="media-item">
                <h3>📹 Interview Video</h3>
                <video 
                  controls 
                  className="video-player"
                  src={`${API_URL}${candidate.videoUrl}`}
                  style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px' }}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            )}

            {/* PDF Download */}
            {candidate.pdfUrl && (
              <div className="media-item">
                <h3>📄 Interview Report</h3>
                <a 
                  href={`${API_URL}${candidate.pdfUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="download-btn"
                >
                  📥 Download PDF Report
                </a>
              </div>
            )}

            {!candidate.videoUrl && !candidate.pdfUrl && (
              <p className="no-data">No media files available</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default CandidateDetail
