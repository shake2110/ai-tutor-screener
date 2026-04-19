/**
 * Fallback Question Generator
 * Used when OpenAI API fails (quota exceeded, rate limits, etc.)
 * Generates intelligent questions based on question number and teaching field
 */

// Fallback questions organized by question number
const fallbackQuestionBank = {
  2: {
    default: "Could you walk us through your background and what drew you to teaching?",
    subject: "Tell us about your experience teaching {field}.",
  },
  3: {
    default: "How would you explain a complex concept to a student who finds it difficult?",
    subject: "How do you approach teaching difficult topics in {field}?",
  },
  4: {
    default: "Can you describe your preferred teaching methods and why they work for you?",
    subject: "What teaching strategies have been most effective for you in {field}?",
  },
  5: {
    default: "Imagine a student says they don't understand after 5 minutes. How would you handle this?",
    subject: "If a student in {field} class is struggling, what's your approach?",
  },
  6: {
    default: "How do you keep students engaged and motivated during learning sessions?",
    subject: "How do you keep students interested when explaining {field} concepts?",
  },
  7: {
    default: "How do you adapt your teaching to different learning styles?",
    subject: "How do you adapt your teaching approach for different {field} learners?",
  },
  8: {
    default: "What experience do you have with educational technology or online teaching tools?",
    subject: "Which tools or technologies do you use to teach {field}?",
  },
  9: {
    default: "Can you share a success story where you helped a student overcome a learning challenge?",
    subject: "Tell us about a time you helped a student excel in {field}.",
  },
  10: {
    default: "Why do you feel you'd be an excellent fit for this tutoring opportunity?",
    subject: "Why should we select you as a tutor for {field}?",
  },
};

/**
 * Get fallback question for a specific question number
 * @param {number} questionNumber - Question number (2-10)
 * @param {object} candidateData - Candidate profile data
 * @returns {string} Fallback question
 */
export const getFallbackQuestion = (questionNumber, candidateData = {}) => {
  const { teachingField = "your subject" } = candidateData;

  // Get question template
  const questionTemplates = fallbackQuestionBank[questionNumber] || fallbackQuestionBank.default;
  const template = questionTemplates.subject || questionTemplates.default;

  // Replace field placeholder
  const question = template.replace("{field}", teachingField);

  return question;
};

/**
 * Continue interview with fallback questions when OpenAI fails
 * Generates a natural transition message
 * @param {number} questionNumber - Current question number
 * @param {object} candidateData - Candidate profile
 * @returns {object} { message, question }
 */
export const getFallbackResponse = (questionNumber, candidateData = {}) => {
  const transitionMessages = [
    "Let me continue with the next question.",
    "Moving forward...",
    "Let's proceed.",
    "Here's the next question:",
  ];

  const randomTransition = transitionMessages[Math.floor(Math.random() * transitionMessages.length)];
  const question = getFallbackQuestion(questionNumber, candidateData);

  return {
    transitionMessage: randomTransition,
    question,
    fullMessage: `${randomTransition} ${question}`,
  };
};

/**
 * Generate fallback evaluation scores when OpenAI evaluation API fails
 * Returns reasonable default scores based on question count
 * @param {number} questionCount - Number of questions asked
 * @param {array} conversationHistory - Interview conversation
 * @returns {object} Evaluation scores
 */
export const generateFallbackEvaluation = (questionCount = 10, conversationHistory = []) => {
  // Base scores (users will see something reasonable even if API fails)
  const baseScores = {
    communicationSkills: 7,
    subjectKnowledge: 7,
    teachingMethodology: 6,
    patientAndEmpathy: 7,
    adaptabilityToDifferentLearners: 6,
    problemSolvingAbility: 6,
    engagementAndMotivation: 7,
    overallSuitability: 7,
  };

  // Adjust scores slightly based on conversation length as a proxy for engagement
  const responseCount = Math.floor(conversationHistory.length / 2);
  
  if (responseCount < 5) {
    // Short answers might indicate less engagement
    Object.keys(baseScores).forEach(key => {
      baseScores[key] = Math.max(5, baseScores[key] - 1);
    });
  } else if (responseCount > 15) {
    // Longer conversation might indicate better engagement
    Object.keys(baseScores).forEach(key => {
      baseScores[key] = Math.min(9, baseScores[key] + 1);
    });
  }

  const overallScore = Math.round(
    Object.values(baseScores).reduce((a, b) => a + b, 0) / Object.keys(baseScores).length
  );

  return {
    ...baseScores,
    overallScore,
    isUsingFallback: true,
    reason: "Generated using fallback evaluation due to API unavailability",
  };
};

/**
 * Check if error is a recoverable API error (not a validation error)
 * @param {Error} error - The error object
 * @returns {boolean} True if error is recoverable (quota, rate limit, etc.)
 */
export const isRecoverableAPIError = (error) => {
  const recoverableErrors = [
    "ECONNREFUSED", // Connection refused
    "TIMEOUT", // Timeout
    "429", // Rate limit
    "500", // Server error
    "503", // Service unavailable
    "insufficient_quota", // Quota exceeded
    "RateLimitError", // OpenAI rate limit
  ];

  const errorString = `${error.message}${error.code || ""}${error.status || ""}`;
  return recoverableErrors.some(err => errorString.includes(err));
};

export default {
  getFallbackQuestion,
  getFallbackResponse,
  generateFallbackEvaluation,
  isRecoverableAPIError,
};
