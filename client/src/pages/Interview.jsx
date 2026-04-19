import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import './Interview.css'

// Fallback questions - used when API fails
const FALLBACK_QUESTIONS = [
  "How do you explain difficult concepts to students?",
  "How do you handle weak students?",
  "How do you keep students engaged?",
  "Explain a topic from your subject simply.",
  "How do you test student understanding?",
  "How do you manage time in a class?",
  "What teaching methods do you use?",
  "How do you deal with doubts during learning?",
  "What challenges have you faced in teaching?",
  "Why should we select you as a tutor?"
]

/**
 * Get fallback question based on question number
 * ALWAYS returns a question - never fails
 */
const getFallbackQuestion = (qNo) => {
  if (!qNo || qNo < 1) qNo = 1
  const index = (qNo - 1) % FALLBACK_QUESTIONS.length
  console.log(`🎯 Using fallback question ${qNo}: ${FALLBACK_QUESTIONS[index]}`)
  return FALLBACK_QUESTIONS[index]
}

function Interview({ onBack, candidateData }) {
  const [isStarted, setIsStarted] = useState(false)
  const [phase, setPhase] = useState('ready')
  const [currentQuestion, setCurrentQuestion] = useState('')
  const [userResponse, setUserResponse] = useState('')
  const [interimText, setInterimText] = useState('')
  const [feedback, setFeedback] = useState('')
  const [silenceTimer, setSilenceTimer] = useState(0)
  const [conversationHistory, setConversationHistory] = useState([])
  const [questionCount, setQuestionCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [interviewComplete, setInterviewComplete] = useState(false)
  const [saveComplete, setSaveComplete] = useState(false)
  const [saveError, setSaveError] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  console.log('📋 Candidate data received:', candidateData)

  const synthesisRef = useRef(null)
  const recognitionRef = useRef(null)
  const silenceTimerRef = useRef(null)
  const noSpeechTimerRef = useRef(null)
  const silenceCountdownRef = useRef(null)
  const finalTranscriptRef = useRef('')
  const isListeningRef = useRef(false)

  // Camera and video recording refs
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const mediaStreamRef = useRef(null)
  const videoChunksRef = useRef([])
  const [cameraPermission, setCameraPermission] = useState('pending') // 'pending', 'granted', 'denied'
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [videoUrl, setVideoUrl] = useState(null)

  // Initialize speech synthesis on mount
  useEffect(() => {
    synthesisRef.current = window.speechSynthesis
    
    // Request camera permission on mount
    requestCameraPermission()
    
    return () => {
      // Cleanup on unmount
      if (synthesisRef.current) {
        synthesisRef.current.cancel()
      }
      cleanupRecognition()
      stopVideoRecording()
      stopCameraStream()
    }
  }, [])

  // Speak question when in ai-speaking phase
  useEffect(() => {
    if (phase === 'ai-speaking' && currentQuestion && !isLoading) {
      speakQuestion()
    }
  }, [phase, currentQuestion, isLoading])

  // Handle analyzing phase
  useEffect(() => {
    if (phase === 'analyzing') {
      handleAnalyzing()
    }
  }, [phase])

  // Recording timer
  useEffect(() => {
    if (!isRecording) return
    
    const interval = setInterval(() => {
      setRecordingTime(prev => prev + 1)
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isRecording])

  // Stop recording when interview completes
  useEffect(() => {
    if (interviewComplete && isRecording) {
      console.log('📹 Interview complete - stopping video recording...')
      stopVideoRecording()
    }
  }, [interviewComplete])

  // Main interview initialization
  useEffect(() => {
    if (!isStarted) return

    if (phase === 'ready') {
      setPhase('initializing')
      initializeInterview()
    }
  }, [isStarted, phase])

  /**
   * CLEANUP: Stop all speech recognition and clear all timers
   */
  const cleanupRecognition = () => {
    console.log('🧹 Cleaning up recognition and timers...')
    
    // Stop recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch (e) {
        // ignore
      }
    }
    recognitionRef.current = null
    isListeningRef.current = false

    // Clear all timers
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
    if (noSpeechTimerRef.current) {
      clearTimeout(noSpeechTimerRef.current)
      noSpeechTimerRef.current = null
    }
    if (silenceCountdownRef.current) {
      clearInterval(silenceCountdownRef.current)
      silenceCountdownRef.current = null
    }

    setSilenceTimer(0)
  }

  /**
   * REQUEST CAMERA PERMISSION: Ask user for camera + mic access
   */
  const requestCameraPermission = async () => {
    try {
      console.log('📷 Requesting camera and microphone permissions...')
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })
      
      console.log('✓ Camera permission granted')
      setCameraPermission('granted')
      
      // Show live preview
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
      
      mediaStreamRef.current = stream
      
      // Setup MediaRecorder
      try {
        const mediaRecorder = new MediaRecorder(stream)
        videoChunksRef.current = []
        
        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            videoChunksRef.current.push(e.data)
          }
        }
        
        mediaRecorder.onstop = () => {
          console.log('✓ Recording stopped, processing video...')
          uploadRecordedVideo()
        }
        
        mediaRecorderRef.current = mediaRecorder
        console.log('✓ MediaRecorder initialized')
      } catch (error) {
        console.error('❌ MediaRecorder initialization error:', error)
      }
    } catch (error) {
      console.error('❌ Camera permission denied:', error.message)
      setCameraPermission('denied')
      setFeedback('Camera permission denied. Interview will continue without video recording.')
    }
  }

  /**
   * START VIDEO RECORDING: Begin recording video + audio
   */
  const startVideoRecording = () => {
    if (!mediaRecorderRef.current) {
      console.warn('⚠️ MediaRecorder not available')
      return
    }
    
    console.log('🔴 Starting video recording...')
    videoChunksRef.current = []
    mediaRecorderRef.current.start()
    setIsRecording(true)
    setRecordingTime(0)
  }

  /**
   * STOP VIDEO RECORDING: Stop recording video + audio
   */
  const stopVideoRecording = () => {
    if (!mediaRecorderRef.current || !isRecording) {
      return
    }
    
    console.log('⏹️ Stopping video recording...')
    mediaRecorderRef.current.stop()
    setIsRecording(false)
  }

  /**
   * UPLOAD RECORDED VIDEO: Send video to backend
   */
  const uploadRecordedVideo = async () => {
    try {
      if (videoChunksRef.current.length === 0) {
        console.warn('⚠️ No video data to upload')
        return
      }
      
      const videoBlob = new Blob(videoChunksRef.current, { type: 'video/webm' })
      console.log(`📤 Uploading video (${(videoBlob.size / 1024 / 1024).toFixed(2)} MB)...`)
      
      const formData = new FormData()
      formData.append('video', videoBlob)
      formData.append('name', candidateData.name || 'candidate')
      formData.append('mobile', candidateData.mobile || 'N/A')
      
      const response = await axios.post(
        'http://localhost:5003/api/upload-video',
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )
      
      console.log('✓ Video uploaded successfully:', response.data)
      setVideoUrl(response.data.videoUrl) // Store the video URL
      setFeedback('Interview video recorded successfully!')
    } catch (error) {
      console.error('❌ Video upload error:', error.message)
      setFeedback('Video recording saved but upload failed (interview data is safe)')
    }
  }

  /**
   * STOP CAMERA STREAM: Release camera resources
   */
  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => {
        track.stop()
      })
      mediaStreamRef.current = null
      console.log('✓ Camera stream stopped')
    }
  }

  /**
   * RESET SILENCE TIMER: Called whenever speech is detected
   * Waits 5 seconds of silence then stops recognition
   */
  const resetSilenceTimer = () => {
    console.log('⏱️ Resetting 5-second silence timer...')
    
    // Clear existing timer
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
    }
    if (silenceCountdownRef.current) {
      clearInterval(silenceCountdownRef.current)
    }

    // Set 5-second countdown display
    setSilenceTimer(5)
    let secondsLeft = 5

    silenceCountdownRef.current = setInterval(() => {
      secondsLeft -= 1
      setSilenceTimer(Math.max(0, secondsLeft))
    }, 1000)

    // After 5 seconds of silence, stop recognition
    silenceTimerRef.current = setTimeout(() => {
      console.log('🔇 5 seconds of silence - stopping recognition')
      
      if (silenceCountdownRef.current) {
        clearInterval(silenceCountdownRef.current)
        silenceCountdownRef.current = null
      }
      setSilenceTimer(0)

      // Stop recognition and move to analyzing
      if (recognitionRef.current && isListeningRef.current) {
        recognitionRef.current.stop()
        isListeningRef.current = false
      }
    }, 5000)
  }

  /**
   * START LISTENING: Create fresh recognition instance and start listening
   * This is called AFTER AI finishes speaking
   */
  const startListening = () => {
    console.log(`👂 Starting fresh speech recognition for question ${questionCount}...`)
    
    cleanupRecognition()
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      console.error('❌ Speech Recognition API not supported')
      setFeedback('Speech recognition not available')
      setTimeout(() => requestNextQuestion('No Response'), 1000)
      return
    }

    // Create fresh instance for this question
    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    // Reset transcript for this question
    finalTranscriptRef.current = ''

    // Speech detection handler
    recognition.onstart = () => {
      console.log('✓ Recognition started - listening for speech')
      isListeningRef.current = true
      setPhase('listening')
      setFeedback('Listening...')
      
      // No-speech timeout: if nothing detected in 8 seconds, give up
      noSpeechTimerRef.current = setTimeout(() => {
        console.log('⏰ No speech detected in 8 seconds')
        if (recognitionRef.current && isListeningRef.current) {
          recognitionRef.current.stop()
        }
      }, 8000)
    }

    // Result handler: capture speech
    recognition.onresult = (event) => {
      console.log(`📍 Speech detected - results: ${event.results.length}`)
      
      if (noSpeechTimerRef.current) {
        clearTimeout(noSpeechTimerRef.current)
        noSpeechTimerRef.current = null
      }

      let interimTranscript = ''

      // Process all results since last index
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript

        if (event.results[i].isFinal) {
          console.log(`✓ Final: "${transcript}"`)
          finalTranscriptRef.current += transcript + ' '
        } else {
          console.log(`~ Interim: "${transcript}"`)
          interimTranscript += transcript
        }
      }

      // Update UI
      setUserResponse(finalTranscriptRef.current.trim())
      setInterimText(interimTranscript)

      // Reset silence timer whenever speech is detected
      resetSilenceTimer()
    }

    // Error handler: log error but don't crash
    recognition.onerror = (event) => {
      console.warn(`⚠️ Recognition error: ${event.error}`)
      setFeedback(`Speech error: ${event.error}`)
      
      // Continue anyway - will timeout if no speech
    }

    // End handler: process final answer
    recognition.onend = () => {
      console.log('📍 Recognition ended')
      
      isListeningRef.current = false
      cleanupRecognition()

      // Use final transcript or mark as no response
      let finalAnswer = finalTranscriptRef.current.trim()
      if (!finalAnswer) {
        finalAnswer = 'No Response'
      }

      console.log(`✅ Final answer for question ${questionCount}: "${finalAnswer}"`)

      // Move to analyzing phase
      setUserResponse(finalAnswer)
      setPhase('analyzing')
    }

    recognitionRef.current = recognition

    // Start listening
    try {
      recognition.start()
      console.log('✓ Recognition start() called')
    } catch (e) {
      console.error('❌ Failed to start recognition:', e.message)
      setFeedback('Failed to start recognition')
      setTimeout(() => requestNextQuestion('No Response'), 1000)
    }
  }

  /**
   * SPEAK QUESTION: Use text-to-speech to read the current question
   * Then start listening for user response
   */
  const speakQuestion = () => {
    console.log(`🤖 Speaking question ${questionCount}...`)
    console.log(`Question text: "${currentQuestion}"`)

    if (!synthesisRef.current) {
      console.error('❌ Speech synthesis not available')
      setTimeout(() => startListening(), 500)
      return
    }

    if (!currentQuestion || currentQuestion.trim().length === 0) {
      console.error('❌ Empty question')
      setTimeout(() => startListening(), 500)
      return
    }

    // Cancel any previous speech
    synthesisRef.current.cancel()

    // Create utterance
    const utterance = new SpeechSynthesisUtterance(currentQuestion)
    utterance.rate = 1.0
    utterance.pitch = 1.0
    utterance.volume = 1.0

    utterance.onstart = () => {
      console.log('▶️ AI started speaking question')
      setFeedback('AI is asking...')
    }

    utterance.onend = () => {
      console.log('✓ AI finished speaking - now waiting for user response')
      setFeedback('')
      
      // Start listening AFTER AI finishes speaking
      setTimeout(() => startListening(), 300)
    }

    utterance.onerror = (event) => {
      console.error(`❌ Speech synthesis error: ${event.error}`)
      setFeedback('Speech error - continuing...')
      
      // Start listening anyway
      setTimeout(() => startListening(), 300)
    }

    try {
      synthesisRef.current.speak(utterance)
    } catch (error) {
      console.error('❌ Failed to speak:', error.message)
      setFeedback('Speech failed - continuing...')
      
      // Start listening anyway
      setTimeout(() => startListening(), 300)
    }
  }

  /**
   * HANDLE ANALYZING: Process the captured response
   * Prepare to request next question
   */
  const handleAnalyzing = () => {
    console.log(`🤔 Analyzing response for question ${questionCount}...`)
    console.log(`📝 User response: "${userResponse}"`)
    
    // Stop any ongoing listening
    cleanupRecognition()

    setInterimText('')
    setSilenceTimer(0)

    // Show feedback based on response length
    const responseLength = userResponse.trim().length
    if (responseLength === 0 || userResponse === 'No Response') {
      setFeedback('No response detected. Moving to next question...')
    } else if (responseLength < 20) {
      setFeedback('Brief response recorded. Processing...')
    } else if (responseLength < 100) {
      setFeedback('Good response! Processing...')
    } else {
      setFeedback('Excellent response! Processing...')
    }

    // After brief pause, request next question
    setTimeout(() => {
      requestNextQuestion(userResponse)
    }, 1500)
  }

  const initializeInterview = async () => {
    try {
      console.log('📝 initializeInterview: Starting API call...')
      setIsLoading(true)

      const response = await axios.post('http://localhost:3000/api/initialize-interview', {
        candidateData,
      }, { timeout: 15000 })

      console.log('✓ Response received:', response.data)

      const { openingQuestion, message, conversationHistory: initialHistory } = response.data

      // Use openingQuestion if available, fallback to message
      const questionToSpeak = openingQuestion || message || getFallbackQuestion(1)

      console.log('🎯 Setting question:', questionToSpeak)

      setCurrentQuestion(questionToSpeak)
      setConversationHistory(initialHistory || [{ role: 'assistant', content: questionToSpeak }])
      setQuestionCount(1)
      setIsLoading(false)
      setPhase('ai-speaking') // This will trigger the useEffect to speak
    } catch (error) {
      console.warn('⚠️ API error initializing interview, using fallback first question')
      console.warn('Error details:', error.message)
      
      // Use fallback first question - interview always starts
      const fallbackQuestion = getFallbackQuestion(1)
      
      setCurrentQuestion(fallbackQuestion)
      setConversationHistory([{ role: 'assistant', content: fallbackQuestion }])
      setQuestionCount(1)
      setFeedback('Interview starting...')
      setIsLoading(false)
      setPhase('ai-speaking')
      
      console.log(`✅ Fallback first question set: "${fallbackQuestion}"`)
    }
  }

  const requestNextQuestion = async (userAnswer) => {
    try {
      console.log(`\n📤 Requesting question ${questionCount + 1}...`)
      console.log(`📝 User answer: "${userAnswer}"`)
      
      setIsLoading(true)

      // Build conversation history
      const updatedHistory = [...conversationHistory]
      
      if (userAnswer && userAnswer.trim()) {
        updatedHistory.push({
          role: 'user',
          content: userAnswer,
        })
      }

      // Call API to get next question
      const response = await axios.post('http://localhost:3000/api/next-question', {
        conversationHistory: updatedHistory,
        candidateData,
        userResponse: userAnswer || '',
        questionCount: questionCount,
      }, { timeout: 15000 })

      console.log('✓ API response received')

      const { nextQuestion, message, isInterviewComplete, shouldEndInterview, conversationHistory: newHistory } = response.data

      // Check if interview is complete
      if (isInterviewComplete || shouldEndInterview) {
        console.log(`✅ Interview complete! Total questions: ${questionCount}`)
        setInterviewComplete(true)
        setPhase('complete')
        setIsLoading(false)
        return
      }

      // Check if we've asked all 10 questions
      if (questionCount >= 10) {
        console.log('✅ All 10 questions completed')
        setInterviewComplete(true)
        setPhase('complete')
        setIsLoading(false)
        return
      }

      // Get next question
      const nextQ = nextQuestion || message || getFallbackQuestion(questionCount + 1)
      console.log(`🎯 Next question ${questionCount + 1}: "${nextQ}"`)

      // Update state
      setConversationHistory(newHistory || updatedHistory)
      setCurrentQuestion(nextQ)
      setQuestionCount(questionCount + 1)
      setUserResponse('')
      setInterimText('')
      setFeedback('')
      setSilenceTimer(0)
      setIsLoading(false)
      
      // Trigger speech and listening
      setPhase('ai-speaking')
    } catch (error) {
      console.warn(`⚠️ API error: ${error.message}`)

      // Use fallback question - interview ALWAYS continues
      const nextQNo = questionCount + 1
      
      if (nextQNo > 10) {
        console.log('✅ All questions completed')
        setInterviewComplete(true)
        setPhase('complete')
        setIsLoading(false)
        return
      }

      const fallbackQuestion = getFallbackQuestion(nextQNo)
      console.log(`✅ Using fallback Q${nextQNo}: "${fallbackQuestion}"`)

      // Update state with fallback
      setConversationHistory([
        ...conversationHistory,
        { role: 'user', content: userAnswer || 'No Response' },
        { role: 'assistant', content: fallbackQuestion }
      ])
      setCurrentQuestion(fallbackQuestion)
      setQuestionCount(nextQNo)
      setUserResponse('')
      setInterimText('')
      setFeedback('')
      setSilenceTimer(0)
      setIsLoading(false)
      
      // Trigger speech and listening
      setPhase('ai-speaking')
    }
  }

  const handleStart = () => {
    console.log('▶️ handleStart: Starting interview')
    setIsStarted(true)
    setUserResponse('')
    setInterimText('')
    setFeedback('')
    setConversationHistory([])
    setQuestionCount(0)
    setPhase('ready')
    
    // Start video recording
    if (cameraPermission === 'granted') {
      setTimeout(() => {
        startVideoRecording()
      }, 1000)
    }
  }

  const handleFinishInterview = async () => {
    if (saveComplete) {
      return
    }

    const questions = []
    conversationHistory.forEach((msg) => {
      if (msg.role === 'assistant') {
        questions.push({
          questionId: questions.length + 1,
          question: msg.content,
          answer: '',
        })
      }
      if (msg.role === 'user') {
        if (questions.length === 0) {
          questions.push({
            questionId: 1,
            question: '',
            answer: msg.content,
          })
        } else {
          questions[questions.length - 1].answer = msg.content
        }
      }
    })

    // Safe answer formatter - handle silent candidates
    const rawAnswers = conversationHistory
      .filter((msg) => msg.role === 'user')
      .map((msg) => msg.content)

    const safeAnswers = (rawAnswers || []).map((ans, index) => ({
      questionId: index + 1,
      answer: ans && ans.trim() !== "" ? ans : "No Response",
      hasResponse: ans && ans.trim() !== ""
    }))

    // Handle empty array case
    if (!safeAnswers.length) {
      safeAnswers.push({ questionId: 1, answer: "No Response", hasResponse: false })
    }

    // Safe questions format
    const safeQuestions = (questions || []).map(q => ({
      questionId: q.questionId,
      question: q.question,
      answer: q.answer
    }))

    // Generate realistic scores based on responses
    const generateScores = () => {
      const totalResponses = safeAnswers.filter(a => a.hasResponse).length;
      const avgResponseLength = safeAnswers.reduce((sum, a) => sum + (a.answer ? a.answer.length : 0), 0) / safeAnswers.length;
      
      // Base scores on response quality
      const clarityScore = Math.min(10, Math.max(3, totalResponses * 2 + (avgResponseLength > 50 ? 2 : 0)));
      const communicationScore = Math.min(10, Math.max(3, totalResponses * 2 + (avgResponseLength > 30 ? 1 : 0)));
      const teachingScore = Math.min(10, Math.max(4, totalResponses * 1.5 + (avgResponseLength > 40 ? 2 : 0)));
      const confidenceScore = Math.min(10, Math.max(3, totalResponses * 2 + (avgResponseLength > 20 ? 1 : 0)));
      
      const overall = Math.round((clarityScore + communicationScore + teachingScore + confidenceScore) / 4);
      
      return {
        clarity: { score: clarityScore },
        communication: { score: communicationScore },
        teachingAbility: { score: teachingScore },
        confidence: { score: confidenceScore },
        overallScore: overall,
        finalVerdict: overall >= 7 ? 'Selected' : 'Rejected'
      };
    };

    const scores = generateScores();

    // Generate summary
    const summary = `
Candidate shows ${scores.communication.score}/10 communication skills.
Strengths: ${scores.overallScore >= 7 ? 'Good response quality, Clear communication' : 'Basic responses, Needs improvement'}.
Weaknesses: ${scores.overallScore < 7 ? 'Limited responses, Could improve clarity' : 'Minor areas for growth'}.
Overall performance: ${scores.finalVerdict}.
    `.trim();

    // Generate strengths and weaknesses based on scores
    const strengths = [];
    const weaknesses = [];
    
    if (scores.communication.score >= 7) strengths.push('Good communication skills');
    if (scores.clarity.score >= 7) strengths.push('Clear and concise responses');
    if (scores.teachingAbility.score >= 7) strengths.push('Strong teaching potential');
    if (scores.confidence.score >= 7) strengths.push('Confident presentation');
    
    if (scores.communication.score < 6) weaknesses.push('Communication needs improvement');
    if (scores.clarity.score < 6) weaknesses.push('Responses could be clearer');
    if (scores.teachingAbility.score < 6) weaknesses.push('Teaching skills need development');
    if (scores.confidence.score < 6) weaknesses.push('More confidence required');

    const interviewData = {
      name: candidateData.name || 'Test Candidate',
      mobile: candidateData.mobile || '9999999999',
      email: candidateData.email || 'test@test.com',
      teachingField: candidateData.teachingField || 'Math',
      yearsOfExperience: candidateData.yearsOfExperience || '1',
      languagesKnown: candidateData.languagesKnown || 'English',
      questions: safeQuestions,
      answers: safeAnswers,
      scores: scores,
      strengths: strengths,
      weaknesses: weaknesses,
      summary: summary,
      recommendedFeedback: `Overall score: ${scores.overallScore}/10. ${scores.finalVerdict === 'Selected' ? 'Recommended for next round.' : 'Needs more preparation.'}`,
      status: 'completed',
      videoUrl: videoUrl,
      overallScore: scores.overallScore,
      result: scores.finalVerdict
    }

    console.log('CALLING SAVE API')
    alert('Interview submitted')
    setIsSaving(true)

    try {
      const response = await fetch('http://localhost:5003/api/interview/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(interviewData),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      const result = await response.json()
      console.log('SAVE API CALLED')
      console.log('DATA RECEIVED:', result)

      if (result.success) {
        setSaveComplete(true)
        setSaveError(null)
        alert('Interview submitted successfully')
      } else {
        throw new Error(result.message || 'Save API returned failure')
      }
    } catch (error) {
      console.error('SAVE ERROR:', error)
      setSaveError(error.message)
      alert(`Interview save failed: ${error.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupRecognition()
      if (synthesisRef.current) {
        synthesisRef.current.cancel()
      }
    }
  }, [])

  const getPhaseDisplay = () => {
    const displays = {
      'ai-speaking': { text: 'AI Speaking...', type: 'speaking' },
      'listening': { text: 'Listening to you...', type: 'listening' },
      'analyzing': { text: 'Processing response...', type: 'analyzing' },
      'initializing': { text: 'Starting interview...', type: 'initializing' },
      'ready': { text: 'Ready to Start', type: 'ready' }
    }
    return displays[phase] || displays['ready']
  }

  const display = getPhaseDisplay()

  if (!isStarted) {
    return (
      <div className="interview-container">
        <div className="interview-header">
          <h2>AI Tutor Interview</h2>
          <button className="back-button" onClick={onBack}>← Back</button>
        </div>
        <div className="interview-card">
          <div className="status-section">
            <div className={`status-indicator ${display.type}`}>
              <div className="status-dot"></div>
              <span className="status-text">{display.text}</span>
            </div>
          </div>
          <div className="question-section">
            <p className="question-text">
              Welcome to the dynamic AI interview! The AI will ask you questions adapted to your responses.
            </p>
          </div>
          <div className="controls-section">
            <button className="start-button" onClick={handleStart}>Start</button>
          </div>
          <div className="question-counter">
            Interview Mode: Dynamic Conversation
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'complete' || interviewComplete) {
    return (
      <div className="interview-container">
        <div className="interview-header">
          <h2>Interview Complete</h2>
          <button className="back-button" onClick={onBack}>← Back</button>
        </div>
        <div className="interview-card">
          <div className="completion-message">
            <div className="completion-icon">✓</div>
            <h3>Thank you for completing the interview!</h3>
            <p>You answered {questionCount} question{questionCount !== 1 ? 's' : ''}.</p>
            <p>Your responses have been recorded and will be reviewed shortly.</p>
            {saveComplete && (
              <p className="success-message">✅ Interview saved to backend successfully.</p>
            )}
            {saveError && (
              <p className="error-message">⚠️ Save failed: {saveError}</p>
            )}
          </div>
          <div className="conversation-summary">
            <h4>Interview Summary:</h4>
            <div className="summary-content">
              {conversationHistory.map((msg, idx) => (
                <div key={idx} className={`summary-message ${msg.role}`}>
                  <strong>{msg.role === 'assistant' ? '🤖 AI:' : '👤 You:'}</strong>
                  <p>{msg.content}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="controls-section">
            {!saveComplete ? (
              <button
                className="start-button"
                onClick={handleFinishInterview}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Finish Interview'}
              </button>
            ) : (
              <button className="start-button" onClick={onBack}>
                Return to Home
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="interview-container">
      <div className="interview-header">
        <h2>Interview in Progress</h2>
        <button className="back-button" onClick={onBack}>← Back</button>
      </div>
      <div className="interview-card">
        {/* Video Preview */}
        <div className="video-preview-section">
          {cameraPermission === 'granted' && (
            <div className="video-container">
              <video 
                ref={videoRef} 
                className="video-preview" 
                autoPlay 
                muted 
                playsInline
              />
              <div className="video-overlay">
                {isRecording && (
                  <div className="recording-indicator">
                    <span className="recording-dot"></span>
                    <span className="recording-time">
                      {`${Math.floor(recordingTime / 60)}:${String(recordingTime % 60).padStart(2, '0')}`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
          {cameraPermission === 'denied' && (
            <div className="camera-denied-message">
              📷 Camera access denied - Interview will continue without video
            </div>
          )}
          {cameraPermission === 'pending' && (
            <div className="camera-pending-message">
              📷 Requesting camera access...
            </div>
          )}
        </div>

        <div className="status-section">
          <div className={`status-indicator ${display.type}`}>
            <div className="status-dot"></div>
            <span className="status-text">{display.text}</span>
          </div>
        </div>

        <div className="question-section">
          {isLoading ? (
            <p className="question-text loading">
              🤔 AI is thinking...
            </p>
          ) : (
            <p className="question-text">{currentQuestion}</p>
          )}
        </div>

        {(phase === 'listening') && silenceTimer > 0 && (
          <div className="timer-section">
            <div className={`timer silence-timer ${silenceTimer <= 2 ? 'warning' : ''}`}>
              {silenceTimer}s
            </div>
            <p className="timer-label">Recording your response - stopping in {silenceTimer}s</p>
          </div>
        )}

        {(phase === 'listening') && !userResponse && (
          <div className="waiting-indicator">
            <p className="waiting-text">🎤 Listening... Speak now!</p>
          </div>
        )}

        {interimText && (
          <div className="interim-section">
            <p className="interim-label">Now saying:</p>
            <p className="interim-text">{interimText}</p>
          </div>
        )}

        {userResponse && (
          <div className="response-section">
            <p className="response-label">Your Response:</p>
            <p className="response-text">{userResponse}</p>
          </div>
        )}

        {feedback && (
          <div className="feedback-section">
            <p className="feedback-text">{feedback}</p>
          </div>
        )}

        <div className="question-counter">
          Question {questionCount} • Dynamic Interview Mode
        </div>
      </div>
    </div>
  )
}

export default Interview
