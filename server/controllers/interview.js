import { getOpenAIClient } from '../utils/openai.js';
import {
  getFallbackQuestion,
  getFallbackResponse,
  isRecoverableAPIError,
} from '../utils/fallbackQuestions.js';

// System prompt that adapts to teaching field and experience
const buildSystemPrompt = (candidateData) => {
  const { teachingField, yearsOfExperience, languagesKnown } = candidateData;

  return `You are an expert professional interview conductor for an AI tutor screener. Your role is to conduct a comprehensive, 10-question interview to assess a potential tutor.

CANDIDATE PROFILE:
- Teaching Field: ${teachingField}
- Years of Experience: ${yearsOfExperience}
- Languages Known: ${languagesKnown}

INTERVIEW GUIDELINES:
1. Ask exactly 10 questions total (not more, not less)
2. Questions should progress from general to specific
3. Adapt questions based on the candidate's teaching field and experience level
4. Be professional, encouraging, and conversational
5. Listen actively to responses and follow up when necessary
6. Evaluate teaching ability, subject knowledge, communication skills, and patience

QUESTION STRUCTURE (in order):
1. Opening greeting and self-introduction (already done)
2. Background and experience question (already done)
3. Subject expertise question (specific to ${teachingField})
4. Teaching methodology question
5. Student handling and patience scenario
6. Problem-solving approach question
7. Adaptability to different learning styles
8. Technology and tools familiarity
9. Success story or achievement
10. Motivation and future goals

When responding:
- Keep responses conversational and encouraging
- Ask follow-up questions naturally if the candidate's answer is incomplete
- Do NOT mention the question number or count
- After the 10th response is received, include "[INTERVIEW_COMPLETE]" at the end of your message

IMPORTANT: You have already asked the opening greeting and the first introduction question. Continue from question 3 onwards.`;
};

// Initialize interview with greeting and first question
export const initializeInterview = async (req, res) => {
  try {
    const { candidateData } = req.body;

    if (!candidateData) {
      return res.status(400).json({ error: 'Candidate data is required' });
    }

    // Start conversation with greeting and first question
    const greeting = "Hello, welcome to your AI tutor interview. I hope you're doing well today.";
    const firstQuestion =
      "To begin, please tell me about yourself, your background, and your teaching experience.";

    const initialMessage = `${greeting} ${firstQuestion}`;

    // Initialize conversation history with system context
    const conversationHistory = [
      {
        role: 'assistant',
        content: initialMessage,
      },
    ];

    res.json({
      success: true,
      openingQuestion: initialMessage,
      message: initialMessage,
      conversationHistory,
      questionCount: 1,
      sessionId: Math.random().toString(36).substring(7),
    });
  } catch (error) {
    console.error('Error initializing interview:', error);
    res.status(500).json({ error: 'Failed to initialize interview' });
  }
};

// Get next question based on conversation history
export const getNextQuestion = async (req, res) => {
  try {
    const { conversationHistory, candidateData, questionCount } = req.body;

    if (!conversationHistory || !candidateData || questionCount === undefined) {
      return res
        .status(400)
        .json({ error: 'Conversation history, candidate data, and question count are required' });
    }

    // Check if we've already asked 10 questions
    if (questionCount >= 10) {
      return res.json({
        success: true,
        message: '[INTERVIEW_COMPLETE]',
        shouldEndInterview: true,
        questionCount: 10,
      });
    }

    const client = getOpenAIClient();

    // Build system prompt based on candidate profile
    const systemPrompt = buildSystemPrompt(candidateData);

    try {
      // Call OpenAI to generate next question
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        max_tokens: 500,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          ...conversationHistory,
        ],
      });

      const assistantMessage = response.choices[0].message.content;

      // Update conversation history
      const updatedHistory = [
        ...conversationHistory,
        {
          role: 'assistant',
          content: assistantMessage,
        },
      ];

      // Check if interview should end
      const shouldEnd = assistantMessage.includes('[INTERVIEW_COMPLETE]');

      res.json({
        success: true,
        nextQuestion: assistantMessage.replace('[INTERVIEW_COMPLETE]', '').trim() || 'Can you explain your teaching approach?',
        message: assistantMessage,
        conversationHistory: updatedHistory,
        questionCount: shouldEnd ? 10 : questionCount + 1,
        isInterviewComplete: shouldEnd,
        shouldEndInterview: shouldEnd,
        usingFallback: false,
      });
    } catch (apiError) {
      // Handle OpenAI API errors with fallback
      if (isRecoverableAPIError(apiError)) {
        console.warn(`OpenAI API error (${apiError.status || apiError.code}), using fallback`);

        const nextQuestionNumber = questionCount + 1;
        const { fullMessage: fallbackQuestion } = getFallbackResponse(nextQuestionNumber, candidateData);

        // Update conversation history with fallback question
        const updatedHistory = [
          ...conversationHistory,
          {
            role: 'assistant',
            content: fallbackQuestion,
          },
        ];

        return res.json({
          success: true,
          nextQuestion: fallbackQuestion,
          message: fallbackQuestion,
          conversationHistory: updatedHistory,
          questionCount: questionCount + 1,
          isInterviewComplete: false,
          shouldEndInterview: false,
          usingFallback: true,
          fallbackReason: `API temporarily unavailable (${apiError.status || apiError.code}). Continuing with prepared questions.`,
        });
      }

      // For non-recoverable errors, throw
      throw apiError;
    }
  } catch (error) {
    console.error('Error generating next question:', error);
    res.status(500).json({
      error: 'Failed to generate next question',
      details: error.message,
    });
  }
};

// Process user response and continue conversation
export const processResponse = async (req, res) => {
  try {
    const { conversationHistory, candidateData, userResponse, questionCount } = req.body;

    if (!conversationHistory || !candidateData || !userResponse || questionCount === undefined) {
      return res.status(400).json({
        error: 'Conversation history, candidate data, user response, and question count are required',
      });
    }

    // Check if interview is already complete
    if (questionCount >= 10) {
      return res.json({
        success: true,
        shouldEndInterview: true,
        message: 'Interview is complete',
      });
    }

    const client = getOpenAIClient();
    const systemPrompt = buildSystemPrompt(candidateData);

    // Add user response to conversation
    const updatedHistory = [
      ...conversationHistory,
      {
        role: 'user',
        content: userResponse,
      },
    ];

    try {
      // Get next question from OpenAI
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        max_tokens: 500,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          ...updatedHistory,
        ],
      });

      const assistantMessage = response.choices[0].message.content;

      // Add assistant response to history
      const finalHistory = [
        ...updatedHistory,
        {
          role: 'assistant',
          content: assistantMessage,
        },
      ];

      // Check if interview is complete
      const shouldEnd = assistantMessage.includes('[INTERVIEW_COMPLETE]') || questionCount >= 10;

      res.json({
        success: true,
        nextQuestion: assistantMessage.replace('[INTERVIEW_COMPLETE]', '').trim() || 'Can you explain your teaching approach?',
        message: assistantMessage,
        conversationHistory: finalHistory,
        questionCount: shouldEnd ? 10 : questionCount + 1,
        isInterviewComplete: shouldEnd,
        shouldEndInterview: shouldEnd,
        usingFallback: false,
      });
    } catch (apiError) {
      // Handle OpenAI API errors with fallback
      if (isRecoverableAPIError(apiError)) {
        console.warn(`OpenAI API error (${apiError.status || apiError.code}), using fallback`);

        const nextQuestionNumber = questionCount + 1;
        const { fullMessage: fallbackQuestion } = getFallbackResponse(nextQuestionNumber, candidateData);

        // Add assistant response to history with fallback question
        const finalHistory = [
          ...updatedHistory,
          {
            role: 'assistant',
            content: fallbackQuestion,
          },
        ];

        // Check if we're at the 10th question
        const shouldEnd = nextQuestionNumber >= 10;

        return res.json({
          success: true,
          nextQuestion: fallbackQuestion,
          message: fallbackQuestion,
          conversationHistory: finalHistory,
          questionCount: nextQuestionNumber,
          isInterviewComplete: shouldEnd,
          shouldEndInterview: shouldEnd,
          usingFallback: true,
          fallbackReason: `API temporarily unavailable (${apiError.status || apiError.code}). Continuing with prepared questions.`,
        });
      }

      // For non-recoverable errors, throw
      throw apiError;
    }
  } catch (error) {
    console.error('Error processing response:', error);
    res.status(500).json({
      error: 'Failed to process response',
      details: error.message,
    });
  }
};

// End interview and prepare for evaluation
export const endInterview = async (req, res) => {
  try {
    const { conversationHistory, candidateData } = req.body;

    if (!conversationHistory || !candidateData) {
      return res.status(400).json({ error: 'Conversation history and candidate data are required' });
    }

    // Store interview data for evaluation
    const interviewData = {
      candidateData,
      conversationHistory,
      interviewedAt: new Date().toISOString(),
      totalQuestions: Math.floor(conversationHistory.length / 2) - 1, // Approximate question count
    };

    res.json({
      success: true,
      message: 'Interview ended successfully',
      interviewData,
    });
  } catch (error) {
    console.error('Error ending interview:', error);
    res.status(500).json({ error: 'Failed to end interview' });
  }
};
