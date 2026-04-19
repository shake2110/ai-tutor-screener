/**
 * Utility to convert PDF to Blob for uploading to backend
 * This allows us to generate PDFs on frontend and send to backend for storage
 */

import jsPDF from 'jspdf'

/**
 * Generate PDF and return as Blob
 * @param {Object} reportData - Report data containing candidate info and evaluation
 * @returns {Promise} Blob of the PDF file
 */
export const generatePDFBlob = async (reportData) => {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 15
    const contentWidth = pageWidth - 2 * margin

    let yPosition = margin

    // ========== HEADER SECTION ==========
    doc.setFillColor(13, 110, 91)
    doc.rect(0, 0, pageWidth, 30, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('AI TUTOR SCREENER', pageWidth / 2, 12, { align: 'center' })

    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text('Professional Interview Assessment Report', pageWidth / 2, 20, { align: 'center' })

    yPosition = 35

    // ========== CANDIDATE INFORMATION ==========
    doc.setTextColor(0, 0, 0)
    doc.setFillColor(240, 240, 240)
    doc.rect(margin, yPosition, contentWidth, 10, 'F')

    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('CANDIDATE INFORMATION', margin + 5, yPosition + 6)
    yPosition += 15

    const candidateInfo = [
      ['Name', reportData.name],
      ['Mobile', reportData.mobile],
      ['Teaching Field', reportData.teachingField],
      ['Experience', `${reportData.yearsOfExperience} years`],
      ['Languages', reportData.languagesKnown],
      ['Date', new Date().toLocaleDateString('en-IN')],
    ]

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    candidateInfo.forEach((row, idx) => {
      doc.setFont('helvetica', 'bold')
      doc.text(row[0], margin + 5, yPosition, { maxWidth: 30 })
      doc.setFont('helvetica', 'normal')
      doc.text(': ' + row[1], margin + 40, yPosition, { maxWidth: contentWidth - 45 })
      yPosition += 5
    })

    yPosition += 5

    // ========== OVERALL SCORE ==========
    const score = reportData.evaluation?.overallScore || 0
    const getScoreColor = (s) => {
      if (s >= 8) return [39, 174, 96]
      if (s >= 6) return [243, 156, 18]
      return [231, 76, 60]
    }

    const scoreColor = getScoreColor(score)
    doc.setFillColor(...scoreColor)
    doc.rect(margin, yPosition, contentWidth, 12, 'F')

    doc.setTextColor(255, 255, 255)
    doc.setFontSize(28)
    doc.setFont('helvetica', 'bold')
    doc.text(score.toString(), margin + contentWidth / 2, yPosition + 8, { align: 'center' })

    doc.setTextColor(0, 0, 0)
    yPosition += 18

    // ========== METRICS TABLE ==========
    doc.setFillColor(240, 240, 240)
    doc.rect(margin, yPosition, contentWidth, 8, 'F')
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text('EVALUATION METRICS', margin + 5, yPosition + 5)
    yPosition += 10

    const metrics = [
      { label: 'Clarity', score: reportData.evaluation?.clarity?.score },
      { label: 'Communication', score: reportData.evaluation?.communication?.score },
      { label: 'Subject Knowledge', score: reportData.evaluation?.subjectKnowledge?.score },
      { label: 'Confidence', score: reportData.evaluation?.confidence?.score },
      { label: 'Patience', score: reportData.evaluation?.patience?.score },
      { label: 'Fluency', score: reportData.evaluation?.fluency?.score },
      { label: 'Simplicity', score: reportData.evaluation?.simplicity?.score },
      { label: 'Teaching Ability', score: reportData.evaluation?.teachingAbility?.score },
    ]

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    const colWidth = contentWidth / 2

    metrics.forEach((metric, idx) => {
      if (idx % 2 === 0 && idx !== 0) {
        yPosition += 5
      }

      const xPos = margin + (idx % 2) * colWidth
      const metricScore = metric.score || 0

      doc.text(`${metric.label}: `, xPos + 2, yPosition)
      doc.text(metricScore.toString() + '/10', xPos + colWidth - 12, yPosition)

      if (idx % 2 === 1) {
        yPosition += 0
      }
    })

    yPosition += 8

    // ========== STRENGTHS & WEAKNESSES ==========
    if (reportData.evaluation?.strengths?.length > 0) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text('Strengths:', margin + 5, yPosition)
      yPosition += 4

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      reportData.evaluation.strengths.forEach((strength) => {
        doc.text('• ' + strength, margin + 10, yPosition, { maxWidth: contentWidth - 10 })
        yPosition += 3
      })
      yPosition += 2
    }

    if (reportData.evaluation?.weaknesses?.length > 0) {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text('Areas for Improvement:', margin + 5, yPosition)
      yPosition += 4

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      reportData.evaluation.weaknesses.forEach((weakness) => {
        doc.text('• ' + weakness, margin + 10, yPosition, { maxWidth: contentWidth - 10 })
        yPosition += 3
      })
      yPosition += 2
    }

    // ========== FEEDBACK ==========
    if (reportData.evaluation?.recommendedFeedback) {
      if (yPosition > pageHeight - 40) {
        doc.addPage()
        yPosition = margin
      }

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9)
      doc.text('Feedback:', margin + 5, yPosition)
      yPosition += 4

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      const feedbackLines = doc.splitTextToSize(reportData.evaluation.recommendedFeedback, contentWidth - 10)
      feedbackLines.forEach((line) => {
        if (yPosition > pageHeight - 15) {
          doc.addPage()
          yPosition = margin
        }
        doc.text(line, margin + 5, yPosition)
        yPosition += 3
      })
      yPosition += 5
    }

    // ========== Q&A SECTION ==========
    if (reportData.conversationHistory && reportData.conversationHistory.length > 0) {
      if (yPosition > pageHeight - 30) {
        doc.addPage()
        yPosition = margin
      }

      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text('Interview Q&A', margin + 5, yPosition)
      yPosition += 8

      const qaList = extractQAFromHistory(reportData.conversationHistory)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)

      qaList.slice(0, 20).forEach((qa, idx) => {
        if (yPosition > pageHeight - 15) {
          doc.addPage()
          yPosition = margin
        }

        doc.setFont('helvetica', 'bold')
        doc.setTextColor(13, 110, 91)
        doc.text(`Q${idx + 1}:`, margin + 5, yPosition)
        doc.setTextColor(0, 0, 0)
        doc.setFont('helvetica', 'normal')

        const qLines = doc.splitTextToSize(qa.question, contentWidth - 15)
        qLines.forEach((line, i) => {
          doc.text(line, margin + 10, yPosition + (i > 0 ? i * 3 : 0))
        })
        yPosition += qLines.length * 3 + 2

        doc.setFont('helvetica', 'bold')
        doc.text('A:', margin + 5, yPosition)
        doc.setFont('helvetica', 'normal')

        const aLines = doc.splitTextToSize(qa.answer, contentWidth - 15)
        aLines.forEach((line, i) => {
          if (yPosition > pageHeight - 15) {
            doc.addPage()
            yPosition = margin
          }
          doc.text(line, margin + 10, yPosition + (i > 0 ? i * 3 : 0))
        })
        yPosition += aLines.length * 3 + 4
      })
    }

    // ========== FOOTER ==========
    doc.setFontSize(7)
    doc.setTextColor(150, 150, 150)
    doc.text('Generated on: ' + new Date().toLocaleString('en-IN'), pageWidth / 2, pageHeight - 5, {
      align: 'center',
    })

    // Return as blob
    return doc.output('blob')
  } catch (error) {
    console.error('✗ Error generating PDF blob:', error)
    throw error
  }
}

/**
 * Extract Q&A pairs from conversation history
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
