# PDF Generation Documentation

## Overview

The PDF generation system creates professional interview assessment reports for the AI Tutor Screener using jsPDF. The PDF is generated on the frontend and automatically downloads to the user's default downloads folder.

## File Structure

```
client/src/
├── utils/
│   └── pdfGenerator.js          # PDF generation utility
├── App.jsx                       # Main app component
└── pages/
    └── Results.jsx              # Results page with download button
```

## How It Works

### 1. **Data Collection**
During the interview process, the app collects:
- Candidate information (name, mobile, field, experience)
- Conversation history (Q&A pairs)
- Evaluation scores and feedback

### 2. **PDF Generation Flow**

```
User clicks "Download PDF Report" button
              ↓
App validates all required data exists
              ↓
prepareReportData() formats the data
              ↓
generateInterviewReportPDF() creates PDF
              ↓
PDF is sent to browser for download
              ↓
Browser downloads file automatically
```

### 3. **PDF Features**

✓ **Professional Header** - Teal colored header with title and subtitle
✓ **Candidate Information** - Personal and experience details
✓ **Score Summary** - Overall score with color-coded status (green/orange/red)
✓ **Metrics Table** - All 8 evaluation metrics with scores and feedback
✓ **Assessment Summary** - Strengths and areas for improvement
✓ **Full Feedback** - Complete evaluator comments
✓ **Interview Transcript** - All Q&A pairs
✓ **Automatic Pagination** - New pages added when content exceeds limits
✓ **Professional Styling** - Consistent fonts, colors, and spacing
✓ **Confidentiality Notice** - Footer with timestamp and copyright

## API Reference

### `generateInterviewReportPDF(reportData)`

Generates and downloads a professional PDF report.

**Parameters:**
```javascript
{
  name: string,                    // Candidate name
  mobile: string,                  // Contact number
  teachingField: string,           // Subject/field
  yearsOfExperience: number,       // Work experience
  languagesKnown: string,          // Languages
  interviewDate: string,           // Interview date
  evaluation: {
    overallScore: number (0-10),   // Overall score
    finalVerdict: string,          // "Recommended" or "Not Recommended"
    clarity: { score, feedback },
    simplicity: { score, feedback },
    communication: { score, feedback },
    patience: { score, feedback },
    subjectKnowledge: { score, feedback },
    confidence: { score, feedback },
    fluency: { score, feedback },
    teachingAbility: { score, feedback },
    strengths: string[],           // List of strengths
    weaknesses: string[],          // List of areas for improvement
    recommendedFeedback: string    // Overall feedback
  },
  conversationHistory: [
    { role: "assistant", content: "question" },
    { role: "user", content: "answer" },
    ...
  ]
}
```

**Returns:**
```javascript
{
  success: true,
  filename: "AI_Interview_Report_John_Doe_2025-01-15.pdf"
}
```

**Throws:**
- Error if required data is missing
- Error if evaluation object is invalid

### `prepareReportData(candidateData, evaluation, conversationHistory)`

Formats raw data into the structure required by `generateInterviewReportPDF()`.

**Parameters:**
- `candidateData`: Object with candidate information
- `evaluation`: Evaluation results object
- `conversationHistory`: Array of message objects

**Returns:** Formatted report data object

## Usage Example

```javascript
import { generateInterviewReportPDF, prepareReportData } from './utils/pdfGenerator'

// In your React component
const handleDownloadReport = () => {
  try {
    // Prepare the data
    const reportData = prepareReportData(
      candidateData,
      evaluation,
      conversationHistory
    )

    // Generate and download PDF
    const result = generateInterviewReportPDF(reportData)

    if (result.success) {
      console.log(`PDF saved as: ${result.filename}`)
    }
  } catch (error) {
    console.error('Failed to generate PDF:', error)
    alert('Error generating report')
  }
}
```

## PDF Layout

**Page 1:**
1. Header (Teal background)
2. Candidate Information Section
3. Overall Score Card (colored based on score)
4. Detailed Evaluation Metrics (table)

**Page 2+:**
5. Assessment Summary (Strengths & Areas for Improvement)
6. Evaluator Feedback
7. Interview Transcript (Q&A)
8. Footer with timestamp

## Styling Details

### Colors
- **Header Background**: RGB(13, 110, 91) - Dark teal
- **Section Backgrounds**: RGB(240, 240, 240) - Light gray
- **Alternate Rows**: RGB(245, 245, 245) - Very light gray
- **Score Colors**:
  - Green RGB(46, 204, 113): Score ≥ 7
  - Orange RGB(243, 156, 18): Score 5-7
  - Red RGB(231, 76, 60): Score < 5

### Fonts
- **Headers**: Helvetica Bold, 12-20pt
- **Body**: Helvetica, 9-10pt
- **Metrics**: Helvetica, 9pt

### Spacing
- **Page Margin**: 15mm
- **Automatic Page Breaks**: When content exceeds 90% of page height
- **Text Wrapping**: Maximum width set to content width

## Features

### Automatic Pagination
The PDF automatically adds new pages when:
- Strengths/weaknesses exceed available space
- Feedback text is too long
- Q&A section extends beyond page

### Text Wrapping
Long text is automatically wrapped using jsPDF's `splitTextToSize()` to prevent overflow.

### Smart Truncation
- Questions truncated to 200 characters
- Answers truncated to 300 characters
- Metric feedback preview (40 chars) in table

### File Naming
Generated filename format:
```
AI_Interview_Report_[CandidateName]_[YYYY-MM-DD].pdf
```

Example: `AI_Interview_Report_John_Doe_2025-01-15.pdf`

## Error Handling

The system validates:
1. ✓ All required data is present
2. ✓ Candidate name exists (required for filename)
3. ✓ Evaluation object is not null
4. ✓ Score values are valid numbers
5. ✓ Text content is not empty

If validation fails, an error is thrown with descriptive message.

## Browser Compatibility

Works on:
- Chrome/Edge ✓
- Firefox ✓
- Safari ✓
- Mobile browsers ✓

## File Size

Typical PDF size: 100-300KB depending on:
- Number of Q&A pairs
- Length of feedback text
- Number of pages

## Performance

- **Generation Time**: < 1 second
- **Memory Usage**: < 10MB
- **No Server Dependency**: Runs entirely in browser

## Troubleshooting

### PDF not downloading
- Check browser's download settings
- Ensure pop-ups are not blocked
- Try a different browser

### Missing data in PDF
- Verify all evaluation fields are completed
- Check conversation history has Q&A pairs
- Ensure candidate data is fully filled

### Formatting issues
- Check candidate name (special characters may be truncated)
- Verify text length (very long feedback may overflow)
- Clear browser cache and regenerate

## Future Enhancements

Possible improvements:
- [ ] Add candidate photo to header
- [ ] Include company logo/branding
- [ ] Add QR code for referencing
- [ ] Email PDF directly
- [ ] Custom branding options
- [ ] Multiple language support
- [ ] Digital signature support
