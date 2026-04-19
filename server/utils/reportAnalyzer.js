/**
 * Interview Report Analysis Engine
 * Generates scoring and feedback based on interview responses (no AI required)
 */

/**
 * KEYWORD BONUS SYSTEM
 * Keywords that add bonus to score
 */
const BONUS_KEYWORDS = [
  'example',     // +1
  'student',     // +1
  'explain',     // +1
  'understand',  // +1
  'practice',    // +1
  'method',      // +0.5
  'approach',    // +0.5
  'technique',   // +0.5
  'experience',  // +0.5
  'concept',     // +0.5
  'challenge',   // +0.5
  'solution',    // +0.5
  'learned',     // +0.5
];

/**
 * Calculate score out of 10 based on response quality
 * 
 * Scoring Rules:
 * 1. No Response → 0
 * 2. Length-based:
 *    < 10 words → 3
 *    10-30 words → 5
 *    30-60 words → 7
 *    > 60 words → 8-9
 * 3. Keyword bonus: +1 or +2 per keyword
 * 4. Cap at 10
 */
const analyzeResponseQuality = (response) => {
  const text = response.trim();
  const textLower = text.toLowerCase();
  const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;

  // Rule 1: No Response
  if (!text || text === 'No Response' || wordCount === 0) {
    return {
      score: 0,
      clarity: 0,
      communication: 0,
      teachingAbility: 0,
      confidence: 0,
      lengthScore: 0,
      keywordBonus: 0,
      wordCount: 0,
      details: 'No response provided'
    };
  }

  // Rule 2: Length-based scoring
  let lengthScore = 0;
  if (wordCount < 10) {
    lengthScore = 3;
  } else if (wordCount < 30) {
    lengthScore = 5;
  } else if (wordCount < 60) {
    lengthScore = 7;
  } else {
    // > 60 words → 8-9 (8 for 60-100, 9 for 100+)
    lengthScore = wordCount >= 100 ? 9 : 8;
  }

  // Rule 3: Keyword bonus
  let keywordBonus = 0;
  const foundKeywords = [];
  
  BONUS_KEYWORDS.forEach(keyword => {
    // Count occurrences
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = textLower.match(regex);
    
    if (matches) {
      const count = matches.length;
      // Each keyword occurrence adds bonus
      if (keyword === 'example' || keyword === 'student' || keyword === 'explain' || keyword === 'understand' || keyword === 'practice') {
        // Primary keywords: +1 per occurrence
        keywordBonus += count;
        foundKeywords.push(`${keyword} (x${count})`);
      } else {
        // Secondary keywords: +0.5 per occurrence
        keywordBonus += count * 0.5;
        foundKeywords.push(`${keyword} (x${count})`);
      }
    }
  });

  // Cap keyword bonus at +2
  keywordBonus = Math.min(keywordBonus, 2);

  // Rule 4: Calculate clarity (based on word count and complexity)
  // More words + keywords = better clarity
  const clarity = Math.min(10, Math.round(lengthScore + (keywordBonus * 0.5)));

  // Rule 5: Teaching ability indicator (has teaching keywords)
  const hasTeachingKeywords = textLower.includes('student') || textLower.includes('teach') || textLower.includes('class');
  const teachingAbility = hasTeachingKeywords ? Math.min(10, lengthScore + 1) : lengthScore;

  // Rule 6: Confidence indicator (response consistency)
  const hasDetailedExplanation = textLower.includes('example') || textLower.includes('because') || textLower.includes('therefore');
  const confidence = hasDetailedExplanation ? Math.min(10, lengthScore + 0.5) : lengthScore;

  // Rule 7: Final score = length + keyword bonus, capped at 10
  let finalScore = lengthScore + keywordBonus;
  finalScore = Math.min(10, Math.round(finalScore * 10) / 10); // Round to 1 decimal

  return {
    score: finalScore,
    clarity: Math.min(10, clarity),
    communication: Math.min(10, lengthScore),
    teachingAbility: Math.min(10, teachingAbility),
    confidence: Math.min(10, confidence),
    lengthScore,
    keywordBonus,
    wordCount,
    foundKeywords: foundKeywords.length > 0 ? foundKeywords : [],
    details: `${wordCount} words, keywords found: ${foundKeywords.join(', ') || 'none'}`
  };
};

/**
 * Analyze communication quality across all responses
 * Returns scores out of 10 for:
 * - Fluency: consistency in response length
 * - Clarity: presence of explanatory keywords
 * - Grammar: word count > 10 indicates proper sentences
 * - Confidence: detailed responses indicate confidence
 */
const analyzeCommunication = (responses) => {
  if (!responses || responses.length === 0) {
    return {
      fluency: 0,
      clarity: 0,
      grammar: 0,
      confidence: 0,
    };
  }

  // Filter out "No Response"
  const validResponses = responses.filter(r => r && r.trim() !== 'No Response' && r.trim().length > 0);
  
  if (validResponses.length === 0) {
    return {
      fluency: 0,
      clarity: 0,
      grammar: 0,
      confidence: 0,
    };
  }

  // Calculate word counts
  const wordCounts = validResponses.map(r => r.trim().split(/\s+/).length);
  const avgWordCount = wordCounts.reduce((a, b) => a + b, 0) / wordCounts.length;
  const maxWordCount = Math.max(...wordCounts);
  const minWordCount = Math.min(...wordCounts);

  // Fluency: based on average word count consistency
  // If all responses are detailed = high fluency
  const fluency = Math.min(10, Math.round((avgWordCount / 50) * 10));

  // Clarity: based on presence of explanatory keywords
  let clarityCount = 0;
  const clarityKeywords = ['example', 'explain', 'because', 'therefore', 'specifically'];
  validResponses.forEach(response => {
    const textLower = response.toLowerCase();
    clarityKeywords.forEach(keyword => {
      if (textLower.includes(keyword)) clarityCount++;
    });
  });
  const clarity = Math.min(10, Math.round((clarityCount / validResponses.length) * 10));

  // Grammar: responses with 10+ words typically have better grammar
  const wellFormedResponses = validResponses.filter(r => r.split(/\s+/).length > 10).length;
  const grammar = Math.round((wellFormedResponses / validResponses.length) * 10);

  // Confidence: consistency in response quality (low variance = inconsistent/uncertain)
  const variance = wordCounts.length > 1 
    ? Math.sqrt(wordCounts.reduce((sq, n) => sq + Math.pow(n - avgWordCount, 2), 0) / wordCounts.length)
    : 0;
  const hasDetailedResponses = wellFormedResponses / validResponses.length > 0.6;
  const confidence = hasDetailedResponses ? Math.min(10, Math.round(8 + (variance / 50))) : 5;

  return {
    fluency,
    clarity,
    grammar,
    confidence,
  };
};

/**
 * Analyze teaching ability based on responses
 * Returns scores out of 10 for:
 * - Teaching Ability: presence of teaching keywords (student, teach, class, etc)
 * - Subject Knowledge: presence of concept/explanation keywords
 * - Student Handling: references to student challenges/difficulties
 * - Explanation Quality: use of examples and detailed explanations
 */
const analyzeSkills = (responses, teachingField) => {
  if (!responses || responses.length === 0) {
    return {
      teachingAbility: 0,
      subjectKnowledge: 0,
      studentHandling: 0,
      explanationQuality: 0,
    };
  }

  // Combine all responses for analysis
  const allText = responses.join(' ').toLowerCase();
  const validResponses = responses.filter(r => r && r.trim() !== 'No Response');

  // Average response score (out of 10)
  const avgScore = validResponses.length > 0
    ? validResponses.reduce((sum, r) => sum + analyzeResponseQuality(r).score, 0) / validResponses.length
    : 0;

  // Teaching Ability: keywords related to teaching
  const teachingKeywords = ['teach', 'student', 'class', 'lesson', 'instruction', 'tutor', 'subject'];
  const hasTeaching = teachingKeywords.some(kw => allText.includes(kw));
  const teachingAbility = hasTeaching ? Math.min(10, Math.round(avgScore + 1)) : Math.round(avgScore * 0.8);

  // Subject Knowledge: keywords related to concepts and understanding
  const subjectKeywords = ['concept', 'explain', 'understand', 'principle', 'theory', 'knowledge'];
  const hasSubject = subjectKeywords.some(kw => allText.includes(kw));
  const subjectKnowledge = hasSubject ? Math.min(10, Math.round(avgScore + 1)) : Math.round(avgScore * 0.8);

  // Student Handling: keywords related to student management
  const studentHandlingKeywords = ['student', 'difficult', 'struggle', 'challenge', 'weak', 'problem', 'issue', 'handle', 'manage'];
  const hasStudentHandling = studentHandlingKeywords.some(kw => allText.includes(kw));
  const studentHandling = hasStudentHandling ? Math.min(10, Math.round(avgScore + 0.5)) : Math.round(avgScore * 0.7);

  // Explanation Quality: keywords related to examples and clarity
  const explanationKeywords = ['example', 'for instance', 'like', 'step', 'method', 'approach', 'way', 'practice'];
  const hasExplanation = explanationKeywords.some(kw => allText.includes(kw));
  const explanationQuality = hasExplanation ? Math.min(10, Math.round(avgScore + 1)) : Math.round(avgScore * 0.8);

  return {
    teachingAbility: Math.round(teachingAbility * 10) / 10,
    subjectKnowledge: Math.round(subjectKnowledge * 10) / 10,
    studentHandling: Math.round(studentHandling * 10) / 10,
    explanationQuality: Math.round(explanationQuality * 10) / 10,
  };
};

/**
 * Get hiring decision based on overall score
 */
const getHiringDecision = (overallScore) => {
  if (overallScore >= 7.5) return 'Recommended';
  if (overallScore >= 6.0) return 'Recommended with Training';
  if (overallScore >= 4.5) return 'Consider for Interview';
  return 'Not Recommended';
};

/**
 * Generate structured feedback with strengths, weaknesses, and summary
 * All output is out of 10 scores
 */
const generateFeedback = (scores, responses, candidateData, avgResponseLength = 0) => {
  const { overallScore, communication, skills } = scores;
  
  const validResponses = responses.filter(r => r && r.trim() !== 'No Response');
  const actualAvgLength = avgResponseLength > 0
    ? avgResponseLength
    : (validResponses.length > 0
      ? Math.round(validResponses.reduce((sum, r) => sum + r.split(/\s+/).length, 0) / validResponses.length)
      : 0);

  const strengths = [];
  const weaknesses = [];

  // Analyze strengths (scores > 7)
  if (communication.fluency > 7) strengths.push('Fluent and coherent communication');
  if (communication.clarity > 7) strengths.push('Clear and well-structured explanations');
  if (skills.teachingAbility > 7) strengths.push('Strong teaching ability and experience');
  if (skills.subjectKnowledge > 7) strengths.push('Solid subject matter knowledge');
  if (skills.studentHandling > 7) strengths.push('Effective student management skills');
  if (skills.explanationQuality > 7) strengths.push('Provides detailed examples and clarity');
  if (communication.confidence > 7) strengths.push('Demonstrates confidence and consistency');
  
  // Analyze weaknesses (scores < 6)
  if (communication.fluency < 6) weaknesses.push('Communication could be more fluent');
  if (communication.clarity < 6) weaknesses.push('Explanations need more clarity');
  if (skills.teachingAbility < 6) weaknesses.push('Limited evidence of teaching experience');
  if (skills.subjectKnowledge < 6) weaknesses.push('Subject knowledge needs strengthening');
  if (skills.studentHandling < 6) weaknesses.push('Student management experience is limited');
  if (skills.explanationQuality < 6) weaknesses.push('Could provide more detailed explanations');
  if (actualAvgLength < 30) weaknesses.push('Responses are often too brief');

  // Default messages if no specific issues
  if (strengths.length === 0) strengths.push('Completed the full interview');
  if (weaknesses.length === 0) weaknesses.push('None identified');

  // Build feedback paragraph
  const strengthSummary = strengths.slice(0, 3).join(', ');
  const weaknessSummary = weaknesses.slice(0, 2).join('; ');

  const feedbackParagraph = `
Candidate demonstrates ${strengthSummary.toLowerCase()}. Communication skills are ${
    communication.fluency > 7 ? 'strong' : communication.fluency > 5 ? 'adequate' : 'developing'
} with a clarity score of ${communication.clarity}/10. Teaching ability evaluation shows a score of ${skills.teachingAbility}/10, reflecting ${
    skills.teachingAbility > 7 ? 'strong capability' : skills.teachingAbility > 5 ? 'moderate capability' : 'developing capability'
}. Subject knowledge assessment: ${skills.subjectKnowledge}/10.

${weaknesses.length > 0 && weaknesses[0] !== 'None identified' ? `Areas for development: ${weaknessSummary}. ` : ''}${
    overallScore > 7.5
      ? 'Overall assessment: Excellent candidate, highly recommended for tutoring positions.'
      : overallScore > 6.5
      ? 'Overall assessment: Good candidate with potential, recommended for training and placement.'
      : overallScore > 5
      ? 'Overall assessment: Moderate candidate, recommend for focused interview or assessment.'
      : 'Overall assessment: Needs significant development before placement.'
}
  `.trim();

  return {
    strengths: strengths.slice(0, 3),
    weaknesses: weaknesses.slice(0, 2),
    feedback: feedbackParagraph,
  };
};

/**
 * Generate complete interview report with proper scoring
 * All scores out of 10
 */
export const generateInterviewReport = (candidateData, conversationHistory, evaluation = {}) => {
  // Extract Q&A from conversation - only user responses (answers)
  const responses = [];
  for (let i = 0; i < conversationHistory.length; i++) {
    if (conversationHistory[i].role === 'user') {
      const response = conversationHistory[i].content.trim();
      if (response && response.length > 0) {
        responses.push(response);
      }
    }
  }

  // Remove duplicates and filter
  const uniqueResponses = [...new Set(responses)].filter(r => r.trim().length > 0);

  // Analyze each response individually
  const responseAnalysis = uniqueResponses.map((response, idx) => {
    const analysis = analyzeResponseQuality(response);
    return {
      questionNumber: idx + 1,
      response,
      score: analysis.score,
      wordCount: analysis.wordCount,
      clarity: analysis.clarity,
      communication: analysis.communication,
      teachingAbility: analysis.teachingAbility,
      confidence: analysis.confidence,
      keywordBonus: analysis.keywordBonus,
      foundKeywords: analysis.foundKeywords,
    };
  });

  // Calculate communication metrics (out of 10)
  const communication = analyzeCommunication(uniqueResponses);

  // Calculate skill metrics (out of 10)
  const skills = analyzeSkills(uniqueResponses, candidateData.teachingField);

  // Calculate statistics FIRST
  const totalResponses = uniqueResponses.length;
  const noResponseCount = responses.filter(r => r === 'No Response' || r.trim().length === 0).length;
  const avgResponseLength = totalResponses > 0
    ? Math.round(uniqueResponses.reduce((sum, r) => sum + r.split(/\s+/).length, 0) / totalResponses)
    : 0;

  // Calculate overall score (average of all individual scores + skills + communication)
  const individualScores = responseAnalysis.map(item => item.score);
  const avgIndividualScore = individualScores.length > 0
    ? individualScores.reduce((a, b) => a + b, 0) / individualScores.length
    : 0;

  const communicationAvg = (communication.fluency + communication.clarity + communication.grammar + communication.confidence) / 4;
  const skillsAvg = (skills.teachingAbility + skills.subjectKnowledge + skills.studentHandling + skills.explanationQuality) / 4;

  // Overall score = average of individual responses + communication + skills average
  const overallScore = Math.round(
    ((avgIndividualScore * 0.5) + (communicationAvg * 0.25) + (skillsAvg * 0.25)) * 10
  ) / 10;

  // Get hiring decision based on overall score
  const hiringDecision = getHiringDecision(overallScore);

  // Generate feedback with strengths and weaknesses
  const scores = { overallScore, communication, skills };
  const feedbackData = generateFeedback(scores, uniqueResponses, candidateData, avgResponseLength);

  // Calculate max/min scores
  const maxScore = Math.max(...individualScores, 0);
  const minScore = Math.min(...individualScores, 0);

  // Build complete report object
  const report = {
    // Interview Metadata
    interviewDate: new Date().toISOString(),
    totalQuestionsAsked: totalResponses,
    noResponseCount,
    
    // Candidate Details
    candidateDetails: {
      name: candidateData.name || 'N/A',
      mobile: candidateData.mobile || 'N/A',
      teachingField: candidateData.teachingField || 'N/A',
      yearsOfExperience: candidateData.yearsOfExperience || 'N/A',
    },

    // Overall Performance (Main Scores)
    overallPerformance: {
      overallScore: parseFloat(overallScore.toFixed(1)),
      maxScore: parseFloat(maxScore.toFixed(1)),
      minScore: parseFloat(minScore.toFixed(1)),
      averageResponseScore: parseFloat(avgIndividualScore.toFixed(1)),
      hiringDecision,
      averageResponseLength: avgResponseLength,
    },

    // Communication Scores (out of 10)
    communication: {
      fluency: communication.fluency,
      clarity: communication.clarity,
      grammar: communication.grammar,
      confidence: communication.confidence,
      average: parseFloat(communicationAvg.toFixed(1)),
    },

    // Skills Scores (out of 10)
    skills: {
      teachingAbility: parseFloat(skills.teachingAbility.toFixed(1)),
      subjectKnowledge: parseFloat(skills.subjectKnowledge.toFixed(1)),
      studentHandling: parseFloat(skills.studentHandling.toFixed(1)),
      explanationQuality: parseFloat(skills.explanationQuality.toFixed(1)),
      average: parseFloat(skillsAvg.toFixed(1)),
    },

    // Feedback
    feedback: feedbackData.feedback,
    strengths: feedbackData.strengths,
    weaknesses: feedbackData.weaknesses,

    // Individual Response Analysis
    questionsAndResponses: responseAnalysis,

    // AI Evaluation (if provided)
    aiEvaluation: evaluation || {},
  };

  return report;
};

export default {
  generateInterviewReport,
  analyzeResponseQuality,
  analyzeCommunication,
  analyzeSkills,
  getHiringDecision,
  generateFeedback,
};
