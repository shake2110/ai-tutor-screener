/**
 * PDF Report Generator
 * Creates professional interview report PDFs with all details
 */

import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const reportsDir = path.join(__dirname, '../reports');

// Ensure reports directory exists
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}

const COLORS = {
  primary: '#1e40af', // Blue
  secondary: '#64748b', // Gray
  accent: '#10b981', // Green
  warning: '#f59e0b', // Amber
  danger: '#ef4444', // Red
  light: '#f1f5f9', // Light gray
};

/**
 * Generate professional PDF report
 */
export const generatePDFReport = (report, videoPath = null) => {
  return new Promise((resolve, reject) => {
    try {
      const pdfFileName = `interview_report_${report.candidateDetails.name.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
      const pdfPath = path.join(reportsDir, pdfFileName);

      const doc = new PDFDocument({ margin: 40, bufferPages: true });
      const stream = fs.createWriteStream(pdfPath);

      doc.pipe(stream);

      // Header
      addHeader(doc, report);

      // Candidate Details Section
      addCandidateDetails(doc, report.candidateDetails);

      // Performance Summary Section
      addPerformanceSummary(doc, report.performance, report.feedback);

      // Communication Score Section
      addCommunicationAnalysis(doc, report.communication);

      // Skills Evaluation Section
      addSkillsEvaluation(doc, report.skills);

      // Feedback Section
      addFeedbackSection(doc, report);

      // Questions & Responses Section
      addQuestionsAndResponses(doc, report.questionsAndResponses);

      // Video Link Section (if available)
      if (videoPath) {
        addVideoSection(doc, videoPath);
      }

      // Footer
      addFooter(doc);

      // Finalize PDF
      doc.end();

      stream.on('finish', () => {
        resolve({
          success: true,
          pdfPath: `/reports/${pdfFileName}`,
          fileName: pdfFileName,
          fullPath: pdfPath,
        });
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

const addHeader = (doc, report) => {
  // Company Header
  doc.fontSize(24).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text('Cuemath', 50, 50);

  doc.fontSize(10).font('Helvetica').fillColor(COLORS.secondary);
  doc.text('AI Tutor Interview Assessment Report', 50, 75);

  // Divider
  doc.moveTo(50, 90).lineTo(550, 90).stroke(COLORS.light);

  doc.moveDown(0.5);
};

const addCandidateDetails = (doc, candidateDetails) => {
  doc.fontSize(14).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text('CANDIDATE PROFILE');

  doc.fontSize(11).font('Helvetica').fillColor('#000');
  
  const details = [
    ['Name:', candidateDetails.name],
    ['Mobile:', candidateDetails.mobile],
    ['Teaching Field:', candidateDetails.teachingField],
    ['Experience:', `${candidateDetails.yearsOfExperience} years`],
    ['Interview Date:', new Date(candidateDetails.interviewDate).toLocaleDateString()],
  ];

  let y = doc.y + 10;
  details.forEach(([label, value]) => {
    doc.fontSize(10).font('Helvetica-Bold').fillColor(COLORS.secondary);
    doc.text(label, 60, y);
    
    doc.fontSize(10).font('Helvetica').fillColor('#000');
    doc.text(value, 180, y);
    
    y += 20;
  });

  doc.moveDown(1);

  // Divider
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(COLORS.light);
  doc.moveDown(0.5);
};

const addPerformanceSummary = (doc, performance, feedback) => {
  doc.fontSize(14).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text('INTERVIEW PERFORMANCE');

  doc.fontSize(10).font('Helvetica').fillColor('#000');

  // Score Box
  const scoreBoxX = 60;
  const scoreBoxY = doc.y + 10;
  const scoreBoxWidth = 150;
  const scoreBoxHeight = 80;

  // Background
  doc.rect(scoreBoxX, scoreBoxY, scoreBoxWidth, scoreBoxHeight)
    .fillAndStroke(COLORS.light, COLORS.light);

  // Score
  doc.fontSize(36).font('Helvetica-Bold').fillColor(COLORS.accent);
  doc.text(`${performance.overallScore}`, scoreBoxX + 10, scoreBoxY + 15, {
    width: scoreBoxWidth - 20,
    align: 'center',
  });

  doc.fontSize(11).font('Helvetica').fillColor(COLORS.secondary);
  doc.text('out of 10', scoreBoxX + 10, scoreBoxY + 55, {
    width: scoreBoxWidth - 20,
    align: 'center',
  });

  // Decision Box
  const decisionBoxX = scoreBoxX + scoreBoxWidth + 20;
  const getDecisionColor = (decision) => {
    if (decision.includes('Recommended')) return COLORS.accent;
    if (decision.includes('Consider')) return COLORS.warning;
    return COLORS.danger;
  };

  doc.rect(decisionBoxX, scoreBoxY, 300, scoreBoxHeight)
    .fillAndStroke(COLORS.light, COLORS.light);

  doc.fontSize(12).font('Helvetica-Bold').fillColor(getDecisionColor(performance.hiringDecision));
  doc.text(performance.hiringDecision.toUpperCase(), decisionBoxX + 10, scoreBoxY + 15, {
    width: 280,
    align: 'center',
  });

  doc.fontSize(10).font('Helvetica').fillColor(COLORS.secondary);
  doc.text(`Total Responses: ${performance.totalResponses}`, decisionBoxX + 10, scoreBoxY + 40, {
    width: 280,
  });

  doc.fontSize(10).font('Helvetica').fillColor(COLORS.secondary);
  doc.text(`Avg Response Length: ${performance.averageResponseLength} words`, decisionBoxX + 10, scoreBoxY + 55, {
    width: 280,
  });

  doc.fontSize(10).font('Helvetica').fillColor('#000');
  doc.moveDown(5);

  // Feedback
  doc.fontSize(11).font('Helvetica').fillColor('#000');
  doc.text(feedback, 60, doc.y, {
    width: 450,
    align: 'justify',
  });

  doc.moveDown(1);

  // Divider
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(COLORS.light);
  doc.moveDown(0.5);
};

const addCommunicationAnalysis = (doc, communication) => {
  doc.fontSize(14).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text('COMMUNICATION ANALYSIS');

  doc.fontSize(10).font('Helvetica').fillColor('#000');
  doc.moveDown(0.5);

  const metrics = [
    ['Fluency', communication.fluency],
    ['Clarity', communication.clarity],
    ['Grammar', communication.grammar],
    ['Confidence', communication.confidence],
  ];

  metrics.forEach(([metric, score]) => {
    const barWidth = 200;
    const barFilledWidth = (score / 10) * barWidth;

    doc.fontSize(10).font('Helvetica').fillColor(COLORS.secondary);
    doc.text(`${metric}: ${score}/10`, 60, doc.y);

    // Progress bar background
    doc.rect(250, doc.y - 5, barWidth, 15).stroke(COLORS.secondary);

    // Progress bar fill
    const barColor = score >= 8 ? COLORS.accent : score >= 6 ? COLORS.warning : COLORS.danger;
    doc.rect(250, doc.y - 5, barFilledWidth, 15).fill(barColor);

    doc.moveDown(1);
  });

  doc.moveDown(0.5);

  // Average
  doc.fontSize(11).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text(`Average Communication Score: ${communication.average}/10`, 60);

  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(COLORS.light);
  doc.moveDown(0.5);
};

const addSkillsEvaluation = (doc, skills) => {
  doc.fontSize(14).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text('SKILL EVALUATION');

  doc.fontSize(10).font('Helvetica').fillColor('#000');
  doc.moveDown(0.5);

  const metrics = [
    ['Teaching Ability', skills.teachingAbility],
    ['Subject Knowledge', skills.subjectKnowledge],
    ['Student Handling', skills.studentHandling],
    ['Explanation Quality', skills.explanationQuality],
  ];

  metrics.forEach(([metric, score]) => {
    const barWidth = 200;
    const barFilledWidth = (score / 10) * barWidth;

    doc.fontSize(10).font('Helvetica').fillColor(COLORS.secondary);
    doc.text(`${metric}: ${score}/10`, 60, doc.y);

    // Progress bar background
    doc.rect(250, doc.y - 5, barWidth, 15).stroke(COLORS.secondary);

    // Progress bar fill
    const barColor = score >= 8 ? COLORS.accent : score >= 6 ? COLORS.warning : COLORS.danger;
    doc.rect(250, doc.y - 5, barFilledWidth, 15).fill(barColor);

    doc.moveDown(1);
  });

  doc.moveDown(0.5);

  // Average
  doc.fontSize(11).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text(`Average Skill Score: ${skills.average}/10`, 60);

  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(COLORS.light);
  doc.moveDown(0.5);
};

const addFeedbackSection = (doc, report) => {
  doc.fontSize(14).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text('DETAILED FEEDBACK');

  doc.fontSize(10).font('Helvetica').fillColor('#000');
  doc.moveDown(0.5);

  // Strengths
  doc.fontSize(11).font('Helvetica-Bold').fillColor(COLORS.accent);
  doc.text('Strengths:');
  doc.fontSize(10).font('Helvetica').fillColor('#000');
  report.strengths.forEach(strength => {
    doc.text(`• ${strength}`);
  });

  doc.moveDown(0.5);

  // Weaknesses
  doc.fontSize(11).font('Helvetica-Bold').fillColor(COLORS.warning);
  doc.text('Areas for Development:');
  doc.fontSize(10).font('Helvetica').fillColor('#000');
  report.weaknesses.forEach(weakness => {
    doc.text(`• ${weakness}`);
  });

  doc.moveDown(0.5);
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(COLORS.light);
  doc.moveDown(0.5);
};

const addQuestionsAndResponses = (doc, questionsAndResponses) => {
  doc.fontSize(14).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text('INTERVIEW Q&A');

  doc.fontSize(10).font('Helvetica').fillColor('#000');
  doc.moveDown(0.5);

  questionsAndResponses.slice(0, 10).forEach((qa) => {
    doc.fontSize(10).font('Helvetica-Bold').fillColor(COLORS.primary);
    doc.text(`Q${qa.questionNumber}:`);

    doc.fontSize(9).font('Helvetica').fillColor('#333');
    doc.text(qa.response, 60, doc.y, {
      width: 440,
      align: 'left',
    });

    doc.fontSize(9).font('Helvetica').fillColor(COLORS.secondary);
    doc.text(`[Score: ${qa.responseScore}/10 | ${qa.wordCount} words]`, 60);

    doc.moveDown(0.5);
  });

  doc.moveDown(0.5);
};

const addVideoSection = (doc, videoPath) => {
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke(COLORS.light);
  doc.moveDown(0.5);

  doc.fontSize(14).font('Helvetica-Bold').fillColor(COLORS.primary);
  doc.text('INTERVIEW RECORDING');

  doc.fontSize(10).font('Helvetica').fillColor('#000');
  doc.text(`Video available at: ${videoPath}`);

  doc.moveDown(0.5);
};

const addFooter = (doc) => {
  const pageCount = doc.bufferedPageRange().count;
  
  for (let i = 0; i < pageCount; i++) {
    doc.switchToPage(i);
    
    // Footer line
    doc.moveTo(50, doc.page.height - 60).lineTo(550, doc.page.height - 60).stroke(COLORS.light);

    // Footer text
    doc.fontSize(9).font('Helvetica').fillColor(COLORS.secondary);
    doc.text('Cuemath AI Tutor Assessment Report', 50, doc.page.height - 50);
    doc.text(`Page ${i + 1} of ${pageCount}`, 500, doc.page.height - 50, { align: 'right' });
    
    doc.text(new Date().toLocaleString(), 50, doc.page.height - 30);
  }
};

export default {
  generatePDFReport,
};
