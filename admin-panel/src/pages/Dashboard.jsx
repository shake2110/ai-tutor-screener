import React, { useState, useEffect } from 'react'
import '../styles/Dashboard.css'
import CandidateCard from '../components/CandidateCard'

function Dashboard({ onViewCandidate }) {
  const API_URL = import.meta.env.VITE_API_URL

  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterField, setFilterField] = useState('')
  const [stats, setStats] = useState({
    totalCandidates: 0,
    averageScore: 0,
    highestScore: 0,
    lowestScore: 0,
  })

  useEffect(() => {
    fetchCandidates()
  }, [])

  const fetchCandidates = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log('📥 Fetching candidates from:', `${API_URL}/interview`)
      const response = await fetch(`${API_URL}/interview`)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log('✅ API RESPONSE:', result)

      // Extract the candidates array from the API response
      const interviewList = result.data || []
      console.log('📋 Extracted candidates:', interviewList)

      setCandidates(interviewList)

      // Calculate stats
      if (interviewList.length > 0) {
        const scores = interviewList.map(c => c.overallScore || 0).filter(s => s > 0)
        const avgScore =
          scores.length > 0
            ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
            : 0

        setStats({
          totalCandidates: interviewList.length,
          averageScore: avgScore,
          highestScore: scores.length > 0 ? Math.max(...scores) : 0,
          lowestScore: scores.length > 0 ? Math.min(...scores) : 0,
        })
      } else {
        // Reset stats when no candidates
        setStats({
          totalCandidates: 0,
          averageScore: 0,
          highestScore: 0,
          lowestScore: 0,
        })
      }
    } catch (err) {
      console.error('❌ FETCH ERROR:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.mobile.includes(searchTerm) ||
      candidate.email?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesField = !filterField || candidate.teachingField === filterField

    return matchesSearch && matchesField
  })

  const uniqueFields = [...new Set(candidates.map((c) => c.teachingField))].sort()

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>🎓 Recruiter Admin Panel</h1>
          <p>Interview Management & Candidate Evaluation System</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-label">Total Candidates</div>
            <div className="stat-value">{stats.totalCandidates}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <div className="stat-label">Average Score</div>
            <div className="stat-value">{stats.averageScore}%</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <div className="stat-label">Highest Score</div>
            <div className="stat-value">{stats.highestScore}%</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📉</div>
          <div className="stat-content">
            <div className="stat-label">Lowest Score</div>
            <div className="stat-value">{stats.lowestScore}%</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filter-section">
        <input
          type="text"
          placeholder="🔍 Search by name, mobile, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />

        <select
          value={filterField}
          onChange={(e) => setFilterField(e.target.value)}
          className="filter-select"
        >
          <option value="">📚 All Teaching Fields</option>
          {uniqueFields.map((field) => (
            <option key={field} value={field}>
              {field}
            </option>
          ))}
        </select>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading candidates...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="error-banner">
          <span>⚠️ Error: {error}</span>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredCandidates.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h2>No candidates found</h2>
          <p>
            {candidates.length === 0
              ? 'No interview data yet. Complete an interview to see candidates here.'
              : 'No candidates match your search criteria.'}
          </p>
        </div>
      )}

      {/* Candidates List */}
      {!loading && filteredCandidates.length > 0 && (
        <>
          <div className="candidates-header">
            <h2>📋 Candidates ({filteredCandidates.length})</h2>
          </div>

          <div className="candidates-grid">
            {filteredCandidates.map((candidate) => (
              <CandidateCard
                key={candidate._id}
                candidate={candidate}
                onClick={() => onViewCandidate(candidate)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default Dashboard
