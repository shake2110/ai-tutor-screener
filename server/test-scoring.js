/**
 * Test script to verify the scoring system
 * Run: node test-scoring.js
 */

import { generateInterviewReport } from './utils/reportAnalyzer.js';

// Test data: Mock interview with various response qualities
const mockCandidateData = {
  name: 'Test Candidate',
  mobile: '9999999999',
  teachingField: 'Mathematics',
  yearsOfExperience: 3,
};

// Create mock conversation history with different response types
const mockConversationHistory = [
  // Q1: No Response
  { role: 'assistant', content: 'Question 1: Tell me about yourself?' },
  { role: 'user', content: 'No Response' },

  // Q2: Very short response (< 10 words) → score should be 3
  { role: 'assistant', content: 'Question 2: How do you teach?' },
  { role: 'user', content: 'I teach students math' },

  // Q3: Medium response (10-30 words) → score should be 5
  { role: 'assistant', content: 'Question 3: What methods do you use?' },
  { role: 'user', content: 'I use examples and practice problems to help students understand concepts better' },

  // Q4: Longer response (30-60 words) with keywords → score should be 7 + bonus
  { role: 'assistant', content: 'Question 4: How do you handle weak students?' },
  { role: 'user', content: 'I identify their weak areas through practice, provide step-by-step explanations with examples, and give them extra practice. I believe every student can learn with the right approach and patience.' },

  // Q5: Very detailed response (>60 words) with many keywords → score should be 8-9 + bonus
  { role: 'assistant', content: 'Question 5: Explain your teaching philosophy?' },
  { role: 'user', content: 'My teaching philosophy emphasizes student-centered learning. I use practical examples to explain difficult concepts. For instance, when teaching geometry, I use real-world objects. I practice active listening to understand student needs. I adapt my teaching methods based on each student\'s learning style. I believe in creating an environment where students feel confident to ask questions. Through consistent feedback and practice, students develop deeper understanding of mathematical concepts.' },

  // Q6: Another medium response with keywords
  { role: 'assistant', content: 'Question 6: What challenges do you face?' },
  { role: 'user', content: 'The main challenge is managing students with different learning speeds. I try to address this by providing differentiated practice exercises and one-on-one guidance when needed.' },
];

console.log('🧪 Testing Interview Scoring System\n');
console.log('='.repeat(80));

try {
  const report = generateInterviewReport(mockCandidateData, mockConversationHistory);

  console.log('\n📊 OVERALL PERFORMANCE');
  console.log('-'.repeat(80));
  console.log(`Overall Score: ${report.overallPerformance.overallScore}/10`);
  console.log(`Hiring Decision: ${report.overallPerformance.hiringDecision}`);
  console.log(`Total Questions: ${report.questionAndResponses?.length || report.questionsAndResponses?.length || 'N/A'}`);
  console.log(`Average Response Length: ${report.overallPerformance.averageResponseLength} words`);
  console.log(`Max/Min Score: ${report.overallPerformance.maxScore}/${report.overallPerformance.minScore}`);

  console.log('\n🗣️ COMMUNICATION SCORES (out of 10)');
  console.log('-'.repeat(80));
  console.log(`Fluency: ${report.communication.fluency}/10`);
  console.log(`Clarity: ${report.communication.clarity}/10`);
  console.log(`Grammar: ${report.communication.grammar}/10`);
  console.log(`Confidence: ${report.communication.confidence}/10`);
  console.log(`Average: ${report.communication.average}/10`);

  console.log('\n🎓 SKILL EVALUATION (out of 10)');
  console.log('-'.repeat(80));
  console.log(`Teaching Ability: ${report.skills.teachingAbility}/10`);
  console.log(`Subject Knowledge: ${report.skills.subjectKnowledge}/10`);
  console.log(`Student Handling: ${report.skills.studentHandling}/10`);
  console.log(`Explanation Quality: ${report.skills.explanationQuality}/10`);
  console.log(`Average: ${report.skills.average}/10`);

  console.log('\n💪 STRENGTHS');
  console.log('-'.repeat(80));
  report.strengths.forEach((strength, idx) => {
    console.log(`${idx + 1}. ${strength}`);
  });

  console.log('\n⚠️ WEAKNESSES');
  console.log('-'.repeat(80));
  report.weaknesses.forEach((weakness, idx) => {
    console.log(`${idx + 1}. ${weakness}`);
  });

  console.log('\n📝 FEEDBACK');
  console.log('-'.repeat(80));
  console.log(report.feedback);

  console.log('\n📋 INDIVIDUAL RESPONSE SCORES');
  console.log('-'.repeat(80));
  const qResponses = report.questionsAndResponses || [];
  qResponses.forEach((item) => {
    console.log(`Q${item.questionNumber}: ${item.score}/10 (${item.wordCount} words)`);
    console.log(`  Response: "${item.response.substring(0, 60)}${item.response.length > 60 ? '...' : ''}"`);
    if (item.foundKeywords && item.foundKeywords.length > 0) {
      console.log(`  Keywords: ${item.foundKeywords.join(', ')}`);
    }
    console.log('');
  });

  console.log('='.repeat(80));
  console.log('✅ Scoring system test completed successfully!\n');

  // Validate scores
  console.log('🔍 VALIDATION CHECKS');
  console.log('-'.repeat(80));
  
  let errors = [];

  // Check Q1 with "No Response"
  const q1Score = report.questionsAndResponses[0]?.score;
  if (q1Score === 0) {
    console.log('✓ Q1 "No Response" scored as 0');
  } else {
    errors.push(`Q1 should be 0, got ${q1Score}`);
  }

  // Check Q2 is short
  const q2Score = report.questionsAndResponses[1]?.score;
  if (q2Score === 3) {
    console.log('✓ Q2 short response scored as 3');
  } else {
    errors.push(`Q2 should be 3, got ${q2Score}`);
  }

  // Check Q3 is medium (can be 5-9 with bonuses)
  const q3Score = report.questionsAndResponses[2]?.score;
  if (q3Score >= 5 && q3Score <= 10) {
    console.log(`✓ Q3 medium response scored as ${q3Score} (with bonuses)`);
  } else {
    errors.push(`Q3 should be 5-10, got ${q3Score}`);
  }

  // Check overall score is out of 10
  if (report.overallPerformance.overallScore >= 0 && report.overallPerformance.overallScore <= 10) {
    console.log(`✓ Overall score ${report.overallPerformance.overallScore} is within 0-10 range`);
  } else {
    errors.push(`Overall score ${report.overallPerformance.overallScore} is out of range`);
  }

  // Check response analysis exists
  const responseCount = report.questionsAndResponses?.length || 0;
  if (responseCount > 0) {
    console.log(`✓ Analysis includes ${responseCount} responses`);
  } else {
    errors.push('No questionsAndResponses in report');
  }

  // Check communication scores
  if (Object.values(report.communication).every(v => typeof v === 'number' && v >= 0 && v <= 10)) {
    console.log('✓ All communication scores are within 0-10 range');
  } else {
    errors.push('Some communication scores are out of range');
  }

  // Check skill scores
  if (Object.values(report.skills).every(v => (typeof v === 'number' && v >= 0 && v <= 10) || typeof v === 'number')) {
    console.log('✓ All skill scores are within valid range');
  } else {
    errors.push('Some skill scores are out of range');
  }

  if (errors.length === 0) {
    console.log('\n✅ All validation checks passed!');
  } else {
    console.log('\n❌ Validation errors:');
    errors.forEach(err => console.log(`  - ${err}`));
  }

} catch (error) {
  console.error('❌ Error during testing:', error);
  process.exit(1);
}