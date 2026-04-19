/**
 * Report Controller
 * Handles interview report generation and PDF creation
 */

import { generateInterviewReport } from '../utils/reportAnalyzer.js';
import { generatePDFReport } from '../utils/pdfReportGenerator.js';

export const generateDetailedReport = async (req, res) => {
  try {
    const { conversationHistory, candidateData, evaluation, videoPath } = req.body;

    if (!conversationHistory || !candidateData) {
      return res.status(400).json({
        error: 'Conversation history and candidate data are required',
      });
    }

    console.log('🔄 Generating detailed interview report...');

    // Generate structured report
    const report = generateInterviewReport(candidateData, conversationHistory, evaluation);

    console.log('✓ Report generated successfully');

    res.json({
      success: true,
      report,
      message: 'Report generated successfully',
    });
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({
      error: 'Failed to generate report',
      details: error.message,
    });
  }
};

export const generateAndDownloadPDF = async (req, res) => {
  try {
    const { conversationHistory, candidateData, evaluation, videoPath } = req.body;

    if (!conversationHistory || !candidateData) {
      return res.status(400).json({
        error: 'Conversation history and candidate data are required',
      });
    }

    console.log('🔄 Generating PDF report...');

    // Generate structured report
    const report = generateInterviewReport(candidateData, conversationHistory, evaluation);

    // Generate PDF
    const pdfResult = await generatePDFReport(report, videoPath);

    console.log('✓ PDF generated successfully:', pdfResult.fileName);

    res.json({
      success: true,
      report,
      pdf: {
        path: pdfResult.pdfPath,
        fileName: pdfResult.fileName,
        message: 'PDF ready for download',
      },
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({
      error: 'Failed to generate PDF',
      details: error.message,
    });
  }
};

export default {
  generateDetailedReport,
  generateAndDownloadPDF,
};
