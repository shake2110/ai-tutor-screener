# AI Resume Parser Setup Guide

## Overview

The resume parsing system now uses **Claude AI** to intelligently extract structured data from resumes. This provides better accuracy compared to regex-based parsing.

## Features

✅ **AI-Powered Extraction** - Uses Claude to understand resume context
✅ **Structured Data** - Extracts: name, phone, college, experience, teaching level, languages
✅ **Fallback Parsing** - Falls back to local parsing if API is unavailable
✅ **Error Handling** - Graceful error handling with user-friendly messages
✅ **Loading State** - Shows "🤖 Parsing resume with AI..." during processing

## Setup Instructions

### 1. Get OpenAI API Key

1. Go to [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Create a new API key
3. Copy the key (you won't be able to see it again)

### 2. Configure Server Environment

1. Open `server/.env`
2. Add your API key:
   ```
   OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxx
   PORT=3000
   NODE_ENV=development
   ```

### 3. Install Dependencies

The OpenAI dependency has been added to `package.json`. Install it:

```bash
cd server
npm install
```

### 4. Start the Server

```bash
npm run dev
```

You should see:
```
✓ Server running on http://localhost:3000
✓ API available at http://localhost:3000/api
```

### 5. Start the Client

In a new terminal:

```bash
cd client
npm run dev
```

## How It Works

### Flow

1. **User uploads resume** → File text is extracted
2. **Text sent to Claude** → AI parses the resume
3. **Structured data returned** → Form fields auto-filled
4. **User can edit** → All fields are editable
5. **Continue to interview** → Data stored in state

### API Endpoint

**POST** `/api/parse-resume`

Request:
```json
{
  "resumeText": "Resume content as plain text..."
}
```

Response (Success):
```json
{
  "success": true,
  "data": {
    "name": "John Doe",
    "phone": "9876543210",
    "college": "IIT Delhi",
    "experience": 5,
    "teachingLevel": "B.Tech",
    "languages": "English, Hindi",
    "email": "john@example.com",
    "qualifications": "B.Tech Computer Science, MBA"
  }
}
```

Response (Error):
```json
{
  "error": "Error message",
  "message": "Detailed error"
}
```

## What Claude AI Extracts

The AI intelligently looks for:

- **Name** - Full name from the resume
- **Phone** - 10-digit phone number (extracts and formats)
- **College** - University/College name from education section
- **Experience** - Years of teaching/work experience
- **Teaching Level** - Matches against: Below 1st Class, 1-5 Class, 6-10, 11-12, B.Tech, BSc, BCom, Medical, JEE
- **Languages** - Languages mentioned in resume
- **Email** - Email address
- **Qualifications** - Main degrees and certifications

## Fallback Logic

If the API fails or is not configured:
- System automatically falls back to local regex-based parsing
- User can still manually fill the form
- No disruption to user experience

## Console Logs

When parsing a resume, you'll see:

```
📄 File uploaded: resume.pdf
✓ Text extracted from file
🤖 Sending resume to AI for parsing...
✓ OpenAI response received
✓ Parsed resume data: {...}
✓ Form auto-filled with AI-extracted data
```

## Troubleshooting

### "Invalid OpenAI API key"

- Check your API key in `.env`
- Verify it starts with `sk-`
- Ensure it's not expired
- Check OpenAI account has API credits

### "API error: 429"

- Rate limit exceeded
- Wait a moment and try again
- Consider upgrading your OpenAI plan

### "Failed to parse AI response"

- Resume text might be garbled
- Try uploading a different resume format
- Check browser console for details

### Fallback to local parsing

- API is not configured
- OpenAI API key is missing
- Network error occurred
- Form will still auto-fill using regex patterns

## Cost Estimation

Using Claude API:

- ~500 tokens per resume parsing
- At ~$0.003 per 1K tokens = ~$0.0015 per resume
- Very affordable for high-volume screening

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `.env` file to git
- API key should be kept confidential
- Only send resume text to API, no user personal data
- Consider encrypting API responses

## File Structure

```
server/
├── controllers/
│   ├── resume.js          ← New: AI resume parser
│   └── screening.js
├── routes/
│   └── index.js           ← Updated: Added resume endpoint
├── server.js
├── package.json           ← Updated: Added openai dependency
├── .env                   ← Add your API key here
└── .env.example           ← Template

client/
├── src/pages/
│   ├── Candidate.jsx      ← Updated: Uses AI parser
│   └── Candidate.css      ← Updated: Added parsing status styles
└── ...
```

## Next Steps

1. ✅ Setup OpenAI API key
2. ✅ Start server with `npm run dev`
3. ✅ Start client with `npm run dev`
4. ✅ Upload a resume to test
5. ✅ Watch the AI parse it in real-time

## Questions?

Check the browser console (F12) for detailed logs showing exactly what the AI extracted and why certain fields might not have filled.
