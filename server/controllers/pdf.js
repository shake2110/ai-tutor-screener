import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Generate professional PDF report
export const generateReport = async (req, res) => {
  try {
    const { candidateData, conversationHistory, evaluation } = req.body;

    if (!candidateData || !conversationHistory || !evaluation) {
      return res.status(400).json({
        error: 'Candidate data, conversation history, and evaluation are required',
      });
    }

    // Create PDF document
    const doc = new PDFDocument({
      margin: 50,
      size: 'A4',
    });

    // Generate unique filename
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `AI_Interview_Report_${candidateData.name.replace(/\s+/g, '_')}_${timestamp}.pdf`;
    const filepath = path.join(__dirname, '../../uploads/reports', filename);

    // Ensure directory exists
    const reportsDir = path.join(__dirname, '../../uploads/reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    // Pipe to file
    const stream = fs.createWriteStream(filepath);
    doc.pipe(stream);

    // Add content
    await addPDFContent(doc, candidateData, conversationHistory, evaluation);

    // Finalize
    doc.end();

    stream.on('finish', () => {
      res.json({
        success: true,
        message: 'Report generated successfully',
        filename,
        filepath: `/reports/${filename}`,
      });
    });

    stream.on('error', (error) => {
      console.error('Stream error:', error);
      res.status(500).json({ error: 'Failed to write PDF file' });
    });
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ error: 'Failed to generate report' });
  }
};

// Helper function to add content to PDF
async function addPDFContent(doc, candidateData, conversationHistory, evaluation) {
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const margin = 50;
  const contentWidth = pageWidth - 2 * margin;

  // Header with company branding
  doc.fontSize(24).font('Helvetica-Bold').text('AI INTERVIEW REPORT', {
    align: 'center',
    width: contentWidth,
  });
  doc.fontSize(10).font('Helvetica').text('Professional Tutor Screener Assessment', {
    align: 'center',
    width: contentWidth,
  });

  // Draw separator line
  doc.moveTo(margin, doc.y + 8).lineTo(pageWidth - margin, doc.y + 8).stroke();
  doc.moveDown(1.5);

  // Candidate Information Section
  doc.fontSize(14).font('Helvetica-Bold').text('CANDIDATE INFORMATION', {
    underline: true,
    width: contentWidth,
  });
  doc.moveDown(0.5);
  doc.fontSize(11).font('Helvetica');

  // Candidate table with better formatting
  const candidateTableData = [
    { label: 'Name', value: candidateData.name },
    { label: 'Mobile', value: candidateData.mobile },
    { label: 'Teaching Field', value: candidateData.teachingField },
    {
      label: 'Years of Experience',
      value: `${candidateData.yearsOfExperience} years`,
    },
    { label: 'Languages Known', value: candidateData.languagesKnown },
    { label: 'Interview Date', value: new Date().toLocaleDateString('en-IN') },
  ];

  addKeyValueTable(doc, candidateTableData, contentWidth, margin);
  doc.moveDown(1);

  // Evaluation Scores Section
  doc.fontSize(14).font('Helvetica-Bold').text('EVALUATION SCORES', {
    underline: true,
    width: contentWidth,
  });
  doc.moveDown(0.5);

  // Build metrics with proper formatting
  const metricsData = [
    {
      metric: 'Clarity',
      score: evaluation.clarity.score,
      feedback: evaluation.clarity.feedback,
    },
    {
      metric: 'Simplicity',
      score: evaluation.simplicity.score,
      feedback: evaluation.simplicity.feedback,
    },
    {
      metric: 'Communication',
      score: evaluation.communication.score,
      feedback: evaluation.communication.feedback,
    },
    {
      metric: 'Patience',
      score: evaluation.patience.score,
      feedback: evaluation.patience.feedback,
    },
    {
      metric: 'Subject Knowledge',
      score: evaluation.subjectKnowledge.score,
      feedback: evaluation.subjectKnowledge.feedback,
    },
    {
      metric: 'Confidence',
      score: evaluation.confidence.score,
      feedback: evaluation.confidence.feedback,
    },
    {
      metric: 'Fluency',
      score: evaluation.fluency.score,
      feedback: evaluation.fluency.feedback,
    },
    {
      metric: 'Teaching Ability',
      score: evaluation.teachingAbility.score,
      feedback: evaluation.teachingAbility.feedback,
    },
  ];

  addScoresTable(doc, metricsData, contentWidth, margin);
  doc.moveDown(1);

  // Overall Score Box
  const scoreBoxY = doc.y;
  const scoreColor =
    evaluation.overallScore >= 7
      ? '#2ecc71'
      : evaluation.overallScore >= 5
        ? '#f39c12'
        : '#e74c3c';
  doc.rect(margin, scoreBoxY, contentWidth, 50).fill('#f8f9fa').stroke();
  doc.fontSize(12).font('Helvetica-Bold').fillColor('black').text('Overall Score', {
    x: margin + 15,
    y: scoreBoxY + 10,
  });
  doc.fontSize(28)
    .font('Helvetica-Bold')
    .fillColor(scoreColor)
    .text(`${evaluation.overallScore}/10`, {
      x: margin + 200,
      y: scoreBoxY + 12,
    });
  doc.fontSize(12)
    .font('Helvetica')
    .fillColor('black')
    .text(`Status: ${evaluation.finalVerdict}`, {
      x: margin + 350,
      y: scoreBoxY + 18,
    });
  doc.fillColor('black');
  doc.moveDown(3);

  // Strengths Section
  doc.fontSize(12).font('Helvetica-Bold').text('Strengths:', { width: contentWidth });
  doc.moveDown(0.3);
  doc.fontSize(10).font('Helvetica');
  evaluation.strengths.forEach((strength) => {
    doc.text(`• ${strength}`, { width: contentWidth - 20, indent: 15 });
  });
  doc.moveDown(0.8);

  // Areas for Improvement Section
  doc.fontSize(12).font('Helvetica-Bold').text('Areas for Improvement:', { width: contentWidth });
  doc.moveDown(0.3);
  doc.fontSize(10).font('Helvetica');
  evaluation.weaknesses.forEach((weakness) => {
    doc.text(`• ${weakness}`, { width: contentWidth - 20, indent: 15 });
  });
  doc.moveDown(1);

  // Feedback Section
  doc.fontSize(12).font('Helvetica-Bold').text('Detailed Feedback:', { width: contentWidth });
  doc.moveDown(0.3);
  doc.fontSize(10).font('Helvetica').text(evaluation.recommendedFeedback, {
    width: contentWidth,
    align: 'justify',
  });
  doc.moveDown(1.5);

  // Check if we need a new page for Q&A
  if (doc.y > pageHeight - 150) {
    doc.addPage();
  }

  // Interview Q&A Section
  doc.fontSize(14).font('Helvetica-Bold').text('INTERVIEW TRANSCRIPT', {
    underline: true,
    width: contentWidth,
  });
  doc.moveDown(0.5);
  doc.fontSize(9).font('Helvetica');

  // Extract and display Q&A with better formatting
  const qa = extractQA(conversationHistory);
  qa.forEach((item, idx) => {
    // Check if we need a new page
    if (doc.y > pageHeight - 100) {
      doc.addPage();
    }

    // Question
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#0066cc').text(`Q${idx + 1}: ${item.question}`, {
      width: contentWidth,
    });
    doc.moveDown(0.3);

    // Answer
    doc.fontSize(9).font('Helvetica').fillColor('black').text(`A: ${item.answer}`, {
      width: contentWidth,
      indent: 20,
    });
    doc.moveDown(0.5);
    doc.strokeColor('#cccccc').moveTo(margin, doc.y).lineTo(pageWidth - margin, doc.y).stroke();
    doc.moveDown(0.3);
  });

  // Footer
  doc.moveDown(1);
  doc.fontSize(8).font('Helvetica').text('Generated on: ' + new Date().toLocaleString('en-IN'), {
    align: 'center',
    width: contentWidth,
  });
  doc.text('© AI Tutor Screener - Confidential', { align: 'center', width: contentWidth });
}

// Helper to add key-value table with better text wrapping
function addKeyValueTable(doc, data, contentWidth, margin) {
  const col1Width = 150;
  const col2Width = contentWidth - col1Width;

  data.forEach((row, idx) => {
    const startY = doc.y;

    // Draw row background
    if (idx % 2 === 0) {
      doc.rect(margin, startY - 5, contentWidth, 25).fill('#f8f9fa');
    }

    // Column 1: Label
    doc.fontSize(10)
      .font('Helvetica-Bold')
      .fillColor('#333333')
      .text(row.label, margin + 10, startY, {
        width: col1Width - 20,
      });

    // Column 2: Value (with wrapping)
    doc.fontSize(10)
      .font('Helvetica')
      .fillColor('black')
      .text(row.value, margin + col1Width, startY, {
        width: col2Width - 10,
      });

    doc.moveDown(1.2);
  });
}

// Helper to add evaluation scores table with full feedback
function addScoresTable(doc, data, contentWidth, margin) {
  const colWidths = {
    metric: 120,
    score: 70,
  };

  // Header row
  const headerY = doc.y;
  doc.rect(margin, headerY - 5, contentWidth, 25).fill('#e8e8e8');
  doc.fontSize(10)
    .font('Helvetica-Bold')
    .fillColor('black')
    .text('Metric', margin + 10, headerY, { width: colWidths.metric - 20 });
  doc.fontSize(10)
    .font('Helvetica-Bold')
    .fillColor('black')
    .text('Score', margin + colWidths.metric + 10, headerY, { width: colWidths.score - 20 });
  doc.moveDown(1.5);

  // Data rows
  data.forEach((row, idx) => {
    const startY = doc.y;

    // Alternate row colors
    if (idx % 2 === 0) {
      doc.rect(margin, startY - 5, contentWidth, 40).fill('#f8f9fa');
    }

    // Metric name
    doc.fontSize(9)
      .font('Helvetica')
      .fillColor('black')
      .text(row.metric, margin + 10, startY, {
        width: colWidths.metric - 20,
      });

    // Score
    const scoreColor = row.score >= 7 ? '#2ecc71' : row.score >= 5 ? '#f39c12' : '#e74c3c';
    doc.fontSize(10)
      .font('Helvetica-Bold')
      .fillColor(scoreColor)
      .text(`${row.score}/10`, margin + colWidths.metric + 10, startY, {
        width: colWidths.score - 20,
      });

    // Feedback (wrapped)
    doc.fontSize(8)
      .font('Helvetica-Oblique')
      .fillColor('#666666')
      .text(row.feedback, margin + colWidths.metric + colWidths.score + 10, startY, {
        width: contentWidth - colWidths.metric - colWidths.score - 30,
      });

    doc.moveDown(2);
  });
}

// Extract Q&A pairs with better handling
function extractQA(conversationHistory) {
  const qa = [];
  let currentQuestion = '';

  for (const message of conversationHistory) {
    if (message.role === 'assistant' && !message.content.includes('[INTERVIEW_COMPLETE]')) {
      // Clean up the question text
      currentQuestion = message.content.replace(/\[.*?\]/g, '').trim();
    } else if (message.role === 'user' && currentQuestion) {
      const answer = message.content.trim();
      // Only add if both question and answer exist
      if (currentQuestion && answer) {
        qa.push({
          question: currentQuestion.substring(0, 300), // Limit to 300 chars
          answer: answer.substring(0, 400), // Limit to 400 chars
        });
      }
      currentQuestion = '';
    }
  }

  return qa;
}
