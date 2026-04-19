import { getOpenAIClient } from '../utils/openai.js';
import { generateFallbackEvaluation, isRecoverableAPIError } from '../utils/fallbackQuestions.js';

// Evaluate candidate based on conversation and responses
export const evaluateCandidateInterview = async (req, res) => {
  try {
    const { conversationHistory, candidateData } = req.body;

    if (!conversationHistory || !candidateData) {
      return res.status(400).json({
        error: 'Conversation history and candidate data are required',
      });
    }

    const client = getOpenAIClient();

    // Extract Q&A from conversation history
    const extractedQA = extractQuestionsAndAnswers(conversationHistory);

    // Build evaluation prompt
    const evaluationPrompt = buildEvaluationPrompt(candidateData, extractedQA);

    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        max_tokens: 1500,
        messages: [
          {
            role: 'user',
            content: evaluationPrompt,
          },
        ],
      });

      const evaluationText = response.choices[0].message.content;
      const evaluationScores = parseEvaluationResponse(evaluationText);

      res.json({
        success: true,
        evaluation: evaluationScores,
        rawEvaluation: evaluationText,
        usingFallback: false,
      });
    } catch (apiError) {
      // Handle OpenAI API errors with fallback evaluation
      if (isRecoverableAPIError(apiError)) {
        console.warn(`OpenAI API error in evaluation (${apiError.status || apiError.code}), using fallback evaluation`);

        const fallbackEvaluation = generateFallbackEvaluation(conversationHistory.length, conversationHistory);

        // Convert fallback evaluation to match expected response format
        const formattedEvaluation = {
          clarity: {
            score: fallbackEvaluation.communicationSkills,
            feedback: "Unable to provide detailed feedback due to API unavailability",
          },
          simplicity: {
            score: fallbackEvaluation.teachingMethodology,
            feedback: "Unable to provide detailed feedback due to API unavailability",
          },
          communication: {
            score: fallbackEvaluation.communicationSkills,
            feedback: "Unable to provide detailed feedback due to API unavailability",
          },
          patience: {
            score: fallbackEvaluation.patientAndEmpathy,
            feedback: "Unable to provide detailed feedback due to API unavailability",
          },
          subjectKnowledge: {
            score: fallbackEvaluation.subjectKnowledge,
            feedback: "Unable to provide detailed feedback due to API unavailability",
          },
          confidence: {
            score: fallbackEvaluation.adaptabilityToDifferentLearners,
            feedback: "Unable to provide detailed feedback due to API unavailability",
          },
          fluency: {
            score: fallbackEvaluation.communicationSkills,
            feedback: "Unable to provide detailed feedback due to API unavailability",
          },
          teachingAbility: {
            score: fallbackEvaluation.teachingMethodology,
            feedback: "Unable to provide detailed feedback due to API unavailability",
          },
          overallScore: fallbackEvaluation.overallScore,
          strengths: ["Completed full interview", "Engaged throughout"],
          weaknesses: ["Detailed evaluation unavailable"],
          finalVerdict: fallbackEvaluation.overallScore >= 7 ? "Recommended" : "Consider for Training",
          recommendedFeedback: `Fallback evaluation based on interview completion. Detailed scoring unavailable due to temporary API issue. Overall performance: ${fallbackEvaluation.overallScore}/10.`,
        };

        return res.json({
          success: true,
          evaluation: formattedEvaluation,
          rawEvaluation: "Fallback evaluation used - API temporarily unavailable",
          usingFallback: true,
          fallbackReason: `API temporarily unavailable (${apiError.status || apiError.code}). Used fallback evaluation.`,
        });
      }

      // For non-recoverable errors, throw
      throw apiError;
    }
  } catch (error) {
    console.error('Error evaluating interview:', error);
    res.status(500).json({
      error: 'Failed to evaluate interview',
      details: error.message,
    });
  }
};

// Helper function to extract Q&A pairs from conversation
function extractQuestionsAndAnswers(conversationHistory) {
  const qa = [];
  let currentQuestion = '';

  for (let i = 0; i < conversationHistory.length; i++) {
    const message = conversationHistory[i];

    if (message.role === 'assistant') {
      currentQuestion = message.content;
    } else if (message.role === 'user' && currentQuestion) {
      qa.push({
        question: currentQuestion,
        answer: message.content,
      });
      currentQuestion = '';
    }
  }

  return qa;
}

// Build comprehensive evaluation prompt
function buildEvaluationPrompt(candidateData, questionsAnswers) {
  const qaText = questionsAnswers
    .map(
      (qa, idx) => `
Q${idx + 1}: ${qa.question}
A${idx + 1}: ${qa.answer}
`
    )
    .join('\n');

  return `You are an expert HR evaluator assessing a tutor candidate based on their interview responses.

CANDIDATE PROFILE:
- Name: ${candidateData.name}
- Teaching Field: ${candidateData.teachingField}
- Years of Experience: ${candidateData.yearsOfExperience}
- Languages Known: ${candidateData.languagesKnown}
- Mobile: ${candidateData.mobile}

INTERVIEW Q&A:
${qaText}

Please evaluate this candidate on the following 8 metrics (each on a scale of 1-10, where 10 is excellent and 1 is poor). Consider "No Response" or silence as scoring 1-2 points.

EVALUATION METRICS:
1. Clarity (ability to express ideas clearly and concisely)
2. Simplicity (ability to explain complex concepts in simple terms)
3. Communication (overall communication skills, fluency, confidence in speech)
4. Patience (demonstrated patience, empathy, and supportive attitude toward students)
5. Subject Knowledge (depth and accuracy of subject matter expertise in their field)
6. Confidence (confidence level, decisiveness, and assurance in responses)
7. Fluency (language fluency, vocabulary range, and articulation)
8. Teaching Ability (demonstrated capability to teach effectively, use examples, adapt to learners)

Provide your evaluation in the following JSON format EXACTLY:
{
  "clarity": {
    "score": <number 1-10>,
    "feedback": "<brief feedback>"
  },
  "simplicity": {
    "score": <number 1-10>,
    "feedback": "<brief feedback>"
  },
  "communication": {
    "score": <number 1-10>,
    "feedback": "<brief feedback>"
  },
  "patience": {
    "score": <number 1-10>,
    "feedback": "<brief feedback>"
  },
  "subjectKnowledge": {
    "score": <number 1-10>,
    "feedback": "<brief feedback>"
  },
  "confidence": {
    "score": <number 1-10>,
    "feedback": "<brief feedback>"
  },
  "fluency": {
    "score": <number 1-10>,
    "feedback": "<brief feedback>"
  },
  "teachingAbility": {
    "score": <number 1-10>,
    "feedback": "<brief feedback>"
  },
  "overallScore": <number 1-10 based on average>,
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "weaknesses": ["<weakness1>", "<weakness2>"],
  "finalVerdict": "<Recommended / Not Recommended>",
  "recommendedFeedback": "<2-3 lines of feedback for the candidate>"
}

IMPORTANT: Return ONLY the JSON object, no additional text.`;
}

// Parse evaluation response and extract JSON
function parseEvaluationResponse(responseText) {
  try {
    // Try to extract JSON from the response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Error parsing evaluation response:', error);
    return null;
  }
}
