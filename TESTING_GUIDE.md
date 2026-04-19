# 🧪 Testing the Dynamic AI Interview System

## Pre-Flight Checklist

Before starting, ensure:
- [x] Node.js installed
- [x] Backend running: `npm run dev` (server/)
- [x] Frontend running: `npm run dev` (client/)
- [x] Browser open to http://localhost:5173
- [x] Microphone working
- [x] Speaker/headphones working
- [x] OpenAI API key configured in `.env`

---

## Test Scenario 1: Fresh Interview (New Candidate)

### Setup
1. Navigate to http://localhost:5173
2. You should see the landing page with "Start Interview" button

### Steps

#### Step 1: Start Interview
```
✓ Click "Start Interview" button
✓ Should navigate to candidate profile screen
✓ Should see form fields: name, phone, college, experience, teaching level, languages
```

#### Step 2: Fill Candidate Profile (Optional)
```
✓ Enter your name (e.g., "John Tutor")
✓ Enter phone (e.g., "9876543210")
✓ Enter college (e.g., "MIT")
✓ Enter experience (e.g., "5")
✓ Select teaching level (e.g., "1 to 5 Class")
✓ Enter languages (e.g., "English, Hindi")
✓ Click "Continue" button
```

#### Step 3: Interview Starts
```
Expected: Interview screen loads
Check console (F12):
  - Should see: "📋 Candidate data received: {...}"
  - Should see: "▶️ Interview starting - initializing first question"
  - Should see: "📝 Initializing interview..."
  - Should see: "✓ Opening question received: ..."
  - Should see: "🤖 AI reading question 1"
```

#### Step 4: AI Reads Opening Question
```
Expected: Speaker plays: "Explain fractions to a 9-year-old"

Check on screen:
  - Status shows "AI Speaking..."
  - No transcript yet
  - Question counter shows "Question 1 • Dynamic Interview Mode"
```

#### Step 5: Wait for Your Turn
```
After AI finishes speaking (2-3 seconds):
Expected:
  - Status changes to "Your turn to speak..."
  - Message shows "🎤 Listening... Speak now!"
  - Text appears: "Silence detected - stopping in 5s"

Check console:
  - Should see: "👂 Waiting for user speech on question 1..."
  - Should see: "▶️ Recognition started for question 1"
```

#### Step 6: Speak Your Answer
```
Example answer: "A fraction is a part of a whole number. Like if you have 
a pizza and cut it into 8 slices, one slice is one-eighth of the pizza."

What happens:
  - Your voice is captured in real-time
  - "Now saying:" section shows interim text as you speak
  - Silence timer counts down from 5
  
Check console:
  - Should see: "🎙️ User started speaking - transitioning to user-speaking phase"
  - Should see: "~ Interim: <your words>" as you speak
  - Should see: "✓ Final: <words>" when you pause
```

#### Step 7: Silence Triggers Response Submission
```
After 5 seconds of silence:
Expected:
  - Timer reaches 0
  - Status changes to "Processing response..."
  - "Now saying:" text disappears
  - "Your Response:" shows your full answer
  - Feedback shows: "Excellent response! Processing..."

Check console:
  - Should see: "🔇 5 seconds of silence - stopping recognition"
  - Should see: "✓ Finished capturing response for question 1"
  - Should see: "🤔 Analyzing response for question 1"
  - Should see: "🤔 Requesting next question from AI..."
```

#### Step 8: AI Generates Follow-Up Question
```
Wait 1-2 seconds for backend processing:

Expected:
  - Status shows "Processing response..." (with pulse animation)
  - Feedback updates: "Processing..."
  
Then:
  - New question appears on screen
  - Example: "That's a good start! Can you explain it more simply?"
  - Status changes to "AI Speaking..."
  - AI reads the question via TTS
  - Question counter might show "Question 2 • Dynamic Interview Mode"

Check console:
  - Should see: "📊 Sending conversation history with 2 messages"
  - Should see: "✓ Next question received: ..."
  - Should see: "🤖 AI reading question 2"
  - Should see: "✓ AI finished reading question 2"
```

#### Step 9: Second Round - You Speak Again
```
Status changes to "Your turn to speak..."
🎤 Repeat Steps 5-8

You might say:
"A fraction is a part of something divided into equal pieces. If you eat 
one slice of a pizza with eight slices, you've eaten 1/8 of it."

Expected: Follow-up follow-up question about the topic
```

#### Step 10: Third Round (Different Topic)
```
After 2-3 good answers about fractions, AI might switch topic:

Expected question (example):
"Great explanation! Now, how would you teach a student who doesn't 
understand why we need fractions?"

You answer, silence detected, next question generated...
```

#### Step 11: Fourth Round (Wrap Up)
```
Expected: AI asks final wrapping question
Example: "Perfect! You've shown excellent teaching skills. One last question..."

You answer, AI evaluates...
```

#### Step 12: Interview Completes
```
Expected:
  - Status shows "Interview Complete"
  - Large checkmark appears ✓
  - Message: "Thank you for completing the interview!"
  - Shows: "You answered X questions"
  
New section appears:
  "Interview Summary:"
  Shows all Q&A in conversation flow:
    🤖 AI: "Explain fractions..."
    👤 You: "A fraction is..."
    🤖 AI: "Can you explain..."
    👤 You: "Sure, if you..."
    [... continues for all rounds ...]

Button: "Return to Home" appears

Check console:
  - Should see: "✅ Interview complete"
  - Should see: "📋 Full conversation history saved"
```

---

## Test Scenario 2: Silent Candidate (No Speech)

### Setup
1. Same as Scenario 1 through Step 5

### Steps
#### When AI Says "Your turn to speak..."
```
❌ DON'T SPEAK - Just wait

Expected after 8 seconds:
  - Status changes to "Processing response..."
  - Feedback: "No response detected. Moving on..."
  - New question generated from backend
  
Then: Repeats interview flow

Check console:
  - Should see: "⏰ No speech detected within 8 seconds..."
  - Should see: "❌ Recognition error or timeout"
  - System recovers and continues
```

---

## Test Scenario 3: Check Conversation History

### Setup
1. Use a browser with DevTools open
2. Go through at least 1-2 interview rounds

### Steps
#### Monitor State Updates
```
Console → Filter by: "📊"

You should see messages like:
"📊 Sending conversation history with 2 messages"
"📊 Sending conversation history with 4 messages"
"📊 Sending conversation history with 6 messages"

Each time, history grows by 2 (user + AI)
```

#### Check Network Requests
```
DevTools → Network → XHR

You should see:
1. POST /api/initialize-interview (first load)
2. POST /api/next-question (after each answer)
3. POST /api/next-question (after each answer)
...
```

#### Inspect Response
```
Click on /api/next-question request
→ Response tab
→ Should show JSON:
{
  "nextQuestion": "That's a good example. Can you...",
  "isInterviewComplete": false,
  "reason": null
}

When interview ends:
{
  "nextQuestion": null,
  "isInterviewComplete": true,
  "reason": "Interview completed successfully"
}
```

---

## Test Scenario 4: Error Handling

### Test: Microphone Permission Denied
```
Setup:
  - When browser asks "Allow access to microphone?"
  - Click "Block" or "Don't Allow"

Expected:
  - Status shows error
  - Console shows: "❌ Recognition error: 'permission-denied'"
  - Interview gracefully handles it
```

### Test: Network Interruption
```
Setup:
  - Go through 1-2 interview rounds
  - Disconnect internet
  - Try to speak another answer

Expected:
  - Status shows "Processing response..."
  - Feedback shows: "Error processing response. Ending interview."
  - After 2 seconds, shows completion screen
  - Shows partial conversation history
```

### Test: Browser Speech Recognition Not Available
```
Setup:
  - Open in Safari without Web Speech API support
  - Or disable Web Speech API

Expected:
  - Console shows: "❌ Speech Recognition not supported"
  - Interview component shows: "Not supported on this browser"
  - Graceful degradation
```

---

## Test Scenario 5: Resume Upload

### Setup
1. Start from landing page
2. Click "Start Interview"
3. You're on candidate profile screen

### Steps
```
✓ Click file upload button
✓ Select a PDF/DOC/TXT resume file
✓ Should see: "🤖 Parsing resume with AI..."

Expected after 2-3 seconds:
  - Form auto-fills with:
    • Name from resume
    • Phone from resume
    • College/University name
    • Years of experience
    • Teaching level (if mentioned)
    • Languages known
    • Email address
    • Qualifications

✓ Verify extracted data looks correct
✓ Edit if needed
✓ Click "Continue"
```

---

## Test Scenario 6: Full E2E Flow

### Complete Journey
```
1. Landing page → Click "Start Interview"
2. Candidate form → Upload resume or skip → Click "Continue"
3. Interview starts → 4 Q&A rounds → Interview complete
4. See summary → Click "Return to Home"
5. Back at landing page

Expected:
  - Each step transitions smoothly
  - No errors in console
  - All data preserved through flow
  - Conversation history complete
```

---

## Debugging Checklist

### If Questions Don't Appear
```
Check:
  ❌ Backend running? → npm run dev (server/)
  ❌ API key set? → Check .env file
  ❌ Network requests? → DevTools → Network → check XHR
  ❌ Console errors? → F12 → Console → look for red errors
  
Solution:
  - Restart backend
  - Verify API key is correct
  - Check backend logs for 🤔 messages
```

### If Speech Not Recognized
```
Check:
  ❌ Microphone working? → Test in system settings
  ❌ Browser permissions? → Check address bar, microphone icon
  ❌ Network okay? → Test internet connection
  
Solution:
  - Grant microphone permission
  - Refresh page
  - Try different browser
```

### If Interview Completes Immediately
```
Check:
  ❌ Backend logs → Look for 🤔 messages
  ❌ Network response → Check if isInterviewComplete is true from start
  
Solution:
  - Check OpenAI API quota
  - Check conversation history format
  - Verify backend is receiving requests
```

### If Conversation History Empty
```
Check:
  ❌ conversationHistory state in React DevTools
  ❌ Console for 📊 messages
  
Solution:
  - Check if initializeInterview() called
  - Verify requestNextQuestion() is sending history
```

---

## Expected Logs Pattern

### Successful Interview Flow

```
📋 Candidate data received: {...}
▶️ Interview starting - initializing first question
📝 Initializing interview...
✓ Opening question received: "Explain fractions to a 9-year-old"
🎙️ Initializing fresh recognition for question 1
🤖 AI reading question 1
✓ AI finished reading question 1
👂 Waiting for user speech on question 1...
▶️ Recognition started for question 1
🎙️ User started speaking - transitioning to user-speaking phase
✓ Final: "A fraction is a part of a whole number..."
🔇 5 seconds of silence - stopping recognition
✓ Finished capturing response for question 1
🤔 Analyzing response for question 1
🤔 Requesting next question from AI...
📊 Sending conversation history with 2 messages
✓ Next question received: "Good! Can you give an example?"
🎙️ Initializing fresh recognition for question 2
[... repeats ...]
✅ Interview complete
```

---

## Performance Benchmarks

Expected timings:
- Speech recognition start: < 500ms
- Question generation: 1-2 seconds
- TTS (Text-to-Speech): 2-5 seconds per question
- Total per round: 5-15 seconds

---

## Success Criteria

✅ Interview starts and loads opening question
✅ AI speaks question via TTS
✅ Your speech is recognized
✅ Next question is different/adapted
✅ Conversation history grows
✅ Interview eventually ends
✅ Summary shows all Q&A
✅ No JavaScript errors in console
✅ Network requests succeed (200 status)
✅ Can go through 3-4 full interview rounds

---

## When Everything Works! ✅

You should see:
1. Natural conversation flow
2. AI reads questions naturally
3. Your answers captured clearly
4. Follow-up questions make sense
5. Interview completes after 3-4 questions
6. Full conversation transcript at the end
7. Each interview is unique

---

**Ready to test? Let's go!** 🚀

Start with Scenario 1 and work through the steps. Monitor the browser console (F12) for detailed logs.

Good luck! 🎉
