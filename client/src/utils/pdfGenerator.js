import jsPDF from 'jspdf'

/**
 * Generate a professional interview report PDF
 * @param {Object} reportData - Data object containing all report information
 * @param {string} reportData.name - Candidate name
 * @param {string} reportData.mobile - Candidate mobile number
 * @param {string} reportData.teachingField - Candidate teaching field
 * @param {number} reportData.yearsOfExperience - Years of experience
 * @param {string} reportData.languagesKnown - Languages known
 * @param {Object} reportData.evaluation - Evaluation object with scores and feedback
 * @param {Array} reportData.conversationHistory - Array of Q&A pairs
 * @param {string} reportData.interviewDate - Interview date
 */
export const generateInterviewReportPDF = (reportData) => {
  try {
    console.log('🔨 PDF GENERATOR STARTED')
    console.log('Report Data Keys:', Object.keys(reportData))

    // Validate required data
    if (!reportData) {
      throw new Error('reportData is null or undefined')
    }

    if (!reportData.name) {
      throw new Error('Missing: reportData.name')
    }

    if (!reportData.evaluation) {
      throw new Error('Missing: reportData.evaluation')
    }

    console.log('✓ Data validation passed')

    // Create PDF document
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    console.log('✓ PDF Document created')

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 15
    const contentWidth = pageWidth - 2 * margin

    let yPosition = margin

    // ========== HEADER SECTION ==========
    doc.setFillColor(13, 110, 91) // Dark teal color
    doc.rect(0, 0, pageWidth, 30, 'F')

    // Title
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('AI TUTOR SCREENER', pageWidth / 2, 12, { align: 'center' })

    // Subtitle
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text('Professional Interview Assessment Report', pageWidth / 2, 20, { align: 'center' })

    yPosition = 35

    // ========== CANDIDATE INFORMATION SECTION ==========
    doc.setTextColor(0, 0, 0)
    doc.setFillColor(240, 240, 240)
    doc.rect(margin, yPosition, contentWidth, 10, 'F')

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('CANDIDATE INFORMATION', margin + 5, yPosition + 6)
    yPosition += 15

    // Candidate info table
    const candidateInfo = [
      ['Name', reportData.name],
      ['Mobile Number', reportData.mobile],
      ['Teaching Field', reportData.teachingField],
      ['Years of Experience', `${reportData.yearsOfExperience} years`],
      ['Languages Known', reportData.languagesKnown],
      ['Interview Date', reportData.interviewDate || new Date().toLocaleDateString('en-IN')],
    ]

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    candidateInfo.forEach((row, idx) => {
      doc.setFont('helvetica', 'bold')
      doc.text(row[0], margin + 5, yPosition, { maxWidth: 40 })
      doc.setFont('helvetica', 'normal')
      doc.text(': ' + row[1], margin + 50, yPosition, { maxWidth: contentWidth - 55 })
      yPosition += 6
    })

    yPosition += 5

    // ========== OVERALL SCORE SECTION ==========
    const scoreColor = reportData.evaluation.overallScore >= 7 ? [46, 204, 113] : 
                       reportData.evaluation.overallScore >= 5 ? [243, 156, 18] : 
                       [231, 76, 60]

    doc.setFillColor(...scoreColor)
    doc.rect(margin, yPosition, contentWidth, 25, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text('OVERALL SCORE', margin + 10, yPosition + 8)

    doc.setFontSize(28)
    doc.text(`${reportData.evaluation.overallScore}/10`, margin + contentWidth - 30, yPosition + 13)

    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    doc.text(`Status: ${reportData.evaluation.finalVerdict}`, margin + 10, yPosition + 18)

    yPosition += 32

    // ========== EVALUATION METRICS SECTION ==========
    doc.setTextColor(0, 0, 0)
    doc.setFillColor(240, 240, 240)
    doc.rect(margin, yPosition, contentWidth, 10, 'F')

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('DETAILED EVALUATION METRICS', margin + 5, yPosition + 6)
    yPosition += 15

    // Prepare metrics data for table
    const metricsKeys = [
      'clarity',
      'simplicity',
      'communication',
      'patience',
      'subjectKnowledge',
      'confidence',
      'fluency',
      'teachingAbility',
    ]
    const metricsLabels = [
      'Clarity',
      'Simplicity',
      'Communication',
      'Patience',
      'Subject Knowledge',
      'Confidence',
      'Fluency',
      'Teaching Ability',
    ]

    // Create metrics table manually
    const tableStartY = yPosition
    const col1Width = 50
    const col2Width = 25
    const col3Width = contentWidth - col1Width - col2Width
    const rowHeight = 12

    // Header row
    doc.setFillColor(13, 110, 91)
    doc.rect(margin, tableStartY, contentWidth, rowHeight, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('Metric', margin + 2, tableStartY + 7)
    doc.text('Score', margin + col1Width + 2, tableStartY + 7)
    doc.text('Feedback', margin + col1Width + col2Width + 2, tableStartY + 7)

    // Data rows
    let tableY = tableStartY + rowHeight
    metricsKeys.forEach((key, idx) => {
      const metric = reportData.evaluation[key]
      
      // Alternate row colors
      if (idx % 2 === 0) {
        doc.setFillColor(245, 245, 245)
        doc.rect(margin, tableY, contentWidth, rowHeight, 'F')
      } else {
        doc.setFillColor(255, 255, 255)
        doc.rect(margin, tableY, contentWidth, rowHeight, 'F')
      }

      // Draw borders
      doc.setDrawColor(200, 200, 200)
      doc.rect(margin, tableY, contentWidth, rowHeight)

      doc.setTextColor(0, 0, 0)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)

      // Metric name
      doc.text(metricsLabels[idx], margin + 2, tableY + 7, { maxWidth: col1Width - 4 })

      // Score (with color)
      const scoreNum = metric.score
      const scoreColor = scoreNum >= 7 ? [46, 204, 113] : 
                         scoreNum >= 5 ? [243, 156, 18] : 
                         [231, 76, 60]
      doc.setTextColor(...scoreColor)
      doc.setFont('helvetica', 'bold')
      doc.text(`${scoreNum}/10`, margin + col1Width + 2, tableY + 7)

      // Feedback (truncated)
      doc.setTextColor(0, 0, 0)
      doc.setFont('helvetica', 'normal')
      const feedbackText = metric.feedback.substring(0, 40) + (metric.feedback.length > 40 ? '...' : '')
      doc.text(feedbackText, margin + col1Width + col2Width + 2, tableY + 7, {
        maxWidth: col3Width - 4,
      })

      tableY += rowHeight
    })

    yPosition = tableY + 5

    // ========== STRENGTHS & WEAKNESSES SECTION ==========
    // Check if we need a new page
    if (yPosition > pageHeight - 80) {
      doc.addPage()
      yPosition = margin
    }

    doc.setTextColor(0, 0, 0)
    doc.setFillColor(240, 240, 240)
    doc.rect(margin, yPosition, contentWidth, 10, 'F')

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('ASSESSMENT SUMMARY', margin + 5, yPosition + 6)
    yPosition += 15

    // Strengths
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('Strengths:', margin, yPosition)
    yPosition += 5

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    reportData.evaluation.strengths.forEach((strength) => {
      const lines = doc.splitTextToSize('• ' + strength, contentWidth - 10)
      lines.forEach((line) => {
        if (yPosition > pageHeight - 30) {
          doc.addPage()
          yPosition = margin
        }
        doc.text(line, margin + 5, yPosition)
        yPosition += 5
      })
    })

    yPosition += 3

    // Weaknesses
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text('Areas for Improvement:', margin, yPosition)
    yPosition += 5

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    reportData.evaluation.weaknesses.forEach((weakness) => {
      const lines = doc.splitTextToSize('• ' + weakness, contentWidth - 10)
      lines.forEach((line) => {
        if (yPosition > pageHeight - 30) {
          doc.addPage()
          yPosition = margin
        }
        doc.text(line, margin + 5, yPosition)
        yPosition += 5
      })
    })

    yPosition += 5

    // ========== FEEDBACK SECTION ==========
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      yPosition = margin
    }

    doc.setFillColor(240, 240, 240)
    doc.rect(margin, yPosition, contentWidth, 10, 'F')

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('EVALUATOR FEEDBACK', margin + 5, yPosition + 6)
    yPosition += 15

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    const feedbackLines = doc.splitTextToSize(reportData.evaluation.recommendedFeedback, contentWidth - 10)
    feedbackLines.forEach((line) => {
      if (yPosition > pageHeight - 30) {
        doc.addPage()
        yPosition = margin
      }
      doc.text(line, margin + 5, yPosition)
      yPosition += 5
    })

    yPosition += 8

    // ========== INTERVIEW TRANSCRIPT SECTION ==========
    if (yPosition > pageHeight - 60) {
      doc.addPage()
      yPosition = margin
    }

    doc.setFillColor(240, 240, 240)
    doc.rect(margin, yPosition, contentWidth, 10, 'F')

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('INTERVIEW TRANSCRIPT', margin + 5, yPosition + 6)
    yPosition += 15

    // Extract Q&A from conversation history
    const qaList = extractQAFromHistory(reportData.conversationHistory)

    doc.setFontSize(9)
    qaList.forEach((qa, idx) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 50) {
        doc.addPage()
        yPosition = margin
      }

      // Question
      doc.setTextColor(13, 110, 91)
      doc.setFont('helvetica', 'bold')
      const qLines = doc.splitTextToSize(`Q${idx + 1}: ${qa.question}`, contentWidth - 10)
      qLines.forEach((line) => {
        if (yPosition > pageHeight - 30) {
          doc.addPage()
          yPosition = margin
        }
        doc.text(line, margin + 5, yPosition)
        yPosition += 4
      })

      // Answer
      doc.setTextColor(0, 0, 0)
      doc.setFont('helvetica', 'normal')
      const aLines = doc.splitTextToSize(`A: ${qa.answer}`, contentWidth - 10)
      aLines.forEach((line) => {
        if (yPosition > pageHeight - 20) {
          doc.addPage()
          yPosition = margin
        }
        doc.text(line, margin + 10, yPosition)
        yPosition += 4
      })

      yPosition += 3
    })

    // ========== FOOTER ==========
    yPosition += 10
    doc.setFontSize(8)
    doc.setTextColor(100, 100, 100)
    doc.text(
      'Generated on: ' + new Date().toLocaleString('en-IN'),
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    )
    doc.text('© AI Tutor Screener - Confidential', pageWidth / 2, pageHeight - 5, {
      align: 'center',
    })

    // Generate filename
    const timestamp = new Date().toISOString().split('T')[0]
    const filename = `AI_Interview_Report_${reportData.name.replace(/\s+/g, '_')}_${timestamp}.pdf`

    console.log('📄 PDF Filename:', filename)

    // Save PDF
    console.log('💾 Saving PDF...')
    doc.save(filename)
    console.log('✓ PDF saved successfully')

    const result = { success: true, filename }
    console.log('✓ Returning result:', result)
    return result
  } catch (error) {
    console.error('❌ ERROR in generateInterviewReportPDF:')
    console.error('Error message:', error.message)
    console.error('Full error:', error)
    throw error
  }
}

/**
 * Extract Q&A pairs from conversation history
 * @param {Array} conversationHistory - Array of message objects with role and content
 * @returns {Array} Array of Q&A objects
 */
function extractQAFromHistory(conversationHistory) {
  const qaList = []
  let currentQuestion = ''

  for (const message of conversationHistory) {
    if (message.role === 'assistant' && !message.content.includes('[INTERVIEW_COMPLETE]')) {
      currentQuestion = message.content.replace(/\[.*?\]/g, '').trim()
    } else if (message.role === 'user' && currentQuestion) {
      const answer = message.content.trim()
      if (currentQuestion && answer) {
        qaList.push({
          question: currentQuestion.substring(0, 200),
          answer: answer.substring(0, 300),
        })
      }
      currentQuestion = ''
    }
  }

  return qaList
}

/**
 * Prepare report data from app state
 * @param {Object} candidateData - Candidate information
 * @param {Object} evaluation - Evaluation results
 * @param {Array} conversationHistory - Interview conversation
 * @returns {Object} Formatted report data
 */
export const prepareReportData = (candidateData, evaluation, conversationHistory) => {
  console.log('📋 PREPARING REPORT DATA')
  console.log('Input - candidateData:', candidateData)
  console.log('Input - evaluation keys:', evaluation ? Object.keys(evaluation) : 'null')
  console.log('Input - conversationHistory length:', conversationHistory ? conversationHistory.length : 0)

  const reportData = {
    name: candidateData?.name || 'N/A',
    mobile: candidateData?.mobile || 'N/A',
    teachingField: candidateData?.teachingField || 'N/A',
    yearsOfExperience: candidateData?.yearsOfExperience || 0,
    languagesKnown: candidateData?.languagesKnown || 'N/A',
    interviewDate: new Date().toLocaleDateString('en-IN'),
    evaluation: evaluation || {},
    conversationHistory: conversationHistory || [],
  }

  console.log('✓ Prepared report data keys:', Object.keys(reportData))
  console.log('✓ Report has', reportData.conversationHistory.length, 'conversation items')
  return reportData
}
