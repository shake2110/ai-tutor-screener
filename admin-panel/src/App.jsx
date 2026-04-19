import React, { useState, useEffect } from 'react'
import './App.css'
import Dashboard from './pages/Dashboard'
import CandidateDetail from './components/CandidateDetail'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [selectedCandidate, setSelectedCandidate] = useState(null)

  const handleViewCandidate = (candidate) => {
    setSelectedCandidate(candidate)
    setCurrentPage('detail')
  }

  const handleBack = () => {
    setCurrentPage('dashboard')
    setSelectedCandidate(null)
  }

  return (
    <div className="app">
      {currentPage === 'dashboard' && (
        <Dashboard onViewCandidate={handleViewCandidate} />
      )}
      {currentPage === 'detail' && selectedCandidate && (
        <CandidateDetail candidate={selectedCandidate} onBack={handleBack} />
      )}
    </div>
  )
}

export default App
