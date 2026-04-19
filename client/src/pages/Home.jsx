import React from 'react'
import './Home.css'

function Home({ onStartInterview }) {
  const handleStartInterview = () => {
    onStartInterview()
  }

  return (
    <div className="landing-container">
      <div className="landing-content">
        <div className="logo-section">
          <div className="logo-circle">AI</div>
        </div>
        
        <h1 className="landing-title">AI Tutor Interview</h1>
        
        <p className="landing-subtitle">
          Experience a modern approach to education assessment
        </p>
        
        <button className="start-button" onClick={handleStartInterview}>
          Start Interview
        </button>
        
        <p className="landing-footer">
          Powered by advanced AI technology
        </p>
      </div>
    </div>
  )
}

export default Home
