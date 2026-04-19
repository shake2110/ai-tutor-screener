import React, { useState } from 'react'
import './App.css'
import Home from './pages/Home'
import Candidate from './pages/Candidate'
import Interview from './pages/Interview'
import Results from './pages/Results'
import { generateInterviewReportPDF, prepareReportData } from './utils/pdfGenerator'

function App() {
  console.log('✅ App Component Loaded')
  console.log('🔗 API URL:', import.meta.env.VITE_API_URL)
  
  const [currentPage, setCurrentPage] = useState('home')
  const [candidateData, setCandidateData] = useState(null)
  const [interviewData, setInterviewData] = useState(null)
  const [evaluation, setEvaluation] = useState(null)
  const [conversationHistory, setConversationHistory] = useState([])

  const handleCandidateComplete = (data, resumeFile) => {
    console.log('📋 Candidate data received:', data)
    setCandidateData(data)
    setCurrentPage('interview')
  }

  const handleInterviewComplete = async (history, evalData) => {
    setConversationHistory(history)
    setEvaluation(evalData)
    
    // Auto-save interview to backend immediately on completion
    try {
      console.log('🔄 Auto-saving interview on completion...')
      
      const interviewData = {
        name: candidateData.name || "Test Candidate",
        mobile: candidateData.mobile || "9999999999",
        email: candidateData.email || "test@test.com",
        teachingField: candidateData.teachingField || "Math",
        yearsOfExperience: candidateData.yearsOfExperience || "1",
        languagesKnown: candidateData.languagesKnown || "English",
        questions: history.map((msg, idx) => ({
          questionId: Math.ceil((idx + 1) / 2),
          question: msg.role === 'assistant' ? msg.content : '',
          answer: msg.role === 'user' ? msg.content : '',
        })).filter(q => q.question || q.answer),
        answers: history.filter(msg => msg.role === 'user').map(msg => msg.content),
        scores: evalData || {
          clarity: { score: 5 },
          communication: { score: 5 },
          teaching: { score: 5 },
          confidence: { score: 5 }
        },
        strengths: evalData.strengths || [],
        weaknesses: evalData.weaknesses || [],
        recommendedFeedback: evalData.recommendedFeedback || "Auto generated",
        status: "completed"
      };

      console.log("SENDING TO BACKEND:", interviewData);

      await fetch("http://localhost:5001/api/interview/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(interviewData)
      });
      
      console.log('✅ Interview auto-saved successfully')
    } catch (error) {
      console.error('⚠️ Error auto-saving interview:', error)
    }
    
    setCurrentPage('results')
  }

  const handleDownloadReport = async () => {
    try {
      console.log('═══ INTERVIEW REPORT GENERATION STARTED ═══')
      console.log('Current Page:', currentPage)
      console.log('Candidate Data:', candidateData)
      console.log('Evaluation Data:', evaluation)
      console.log('Step 1: Validating data...')

      // Validate all required data
      if (!candidateData) {
        throw new Error('Missing candidate data')
      }
      if (!evaluation) {
        throw new Error('Missing evaluation data')
      }
      if (!conversationHistory || conversationHistory.length === 0) {
        throw new Error('Missing interview conversation')
      }

      console.log('✓ Step 1: Data validation passed')
      console.log('Step 2: Generating PDF...')

      // Prepare report data
      const reportData = prepareReportData(candidateData, evaluation, conversationHistory)

      // Generate PDF
      const pdfResult = generateInterviewReportPDF(reportData)
      console.log('✓ Step 2: PDF generated and downloaded locally')

      // Also generate PDF blob for backend storage
      const { generatePDFBlob } = await import('./utils/pdfBlobGenerator.js')
      const pdfBlob = await generatePDFBlob(reportData)
      console.log('✓ Step 3: PDF blob created (size:', pdfBlob.size, 'bytes)')

      // Prepare interview data for backend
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
        scores: evaluation,
        strengths: evaluation.strengths || [],
        weaknesses: evaluation.weaknesses || [],
        feedback: evaluation.recommendedFeedback || '',
        duration: 0,
      }

      console.log('Step 4: Saving interview data is handled after completion on the results page')

      alert(
        `✓ Interview Report Complete!\n\n` +
        `PDF Downloaded: ${pdfResult.filename}\n\n` +
        `Interview data will be saved to the backend automatically.`
      )

      console.log('═══ INTERVIEW REPORT GENERATION COMPLETE ═══')
    } catch (error) {
      console.error('✗ Error in handleDownloadReport:', error.message)
      alert(`Failed to complete report process: ${error.message}\n\nCheck console for details.`)
    }
  }

  return (
    <div className="app">
      {currentPage === 'home' && (
        <Home 
          onStartInterview={() => setCurrentPage('candidate')}
        />
      )}
      {currentPage === 'candidate' && (
        <Candidate onContinue={handleCandidateComplete} />
      )}
      {currentPage === 'interview' && (
        <Interview 
          candidateData={candidateData}
          onInterviewComplete={handleInterviewComplete}
          onBack={() => setCurrentPage('home')} 
        />
      )}
      {currentPage === 'results' && (
        <Results
          candidateData={candidateData}
          evaluation={evaluation}
          conversationHistory={conversationHistory}
          onDownloadReport={handleDownloadReport}
        />
      )}
    </div>
  )
}

export default App
