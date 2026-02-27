const { groq } = require('../config/groq');

/**
 * Generate interview questions based on resume and role
 */
async function generateQuestions(parsedResume, role, experienceLevel, targetCompany, questionCount = 10) {
  try {
    const skills = parsedResume.skills?.technical?.join(', ') || 'general technical skills';
    const experience = parsedResume.experience?.[0]?.description || 'various projects';
    const company = targetCompany || 'your target company';

    const prompt = `You are an expert technical interviewer. Generate ${questionCount} interview questions for a ${role} position at ${company}.

Candidate Profile:
- Experience Level: ${experienceLevel}
- Technical Skills: ${skills}
- Background: ${experience}

Generate a diverse mix of questions:
- 40% Technical questions (based on their skills)
- 30% Behavioral questions (STAR method)
- 20% Situational questions (problem-solving)
- 10% Role-specific questions

Return ONLY a JSON array with this structure:
[
  {
    "questionNumber": 1,
    "questionText": "The actual question text",
    "category": "technical|behavioral|situational|role_specific",
    "difficulty": "easy|medium|hard",
    "expectedKeywords": ["keyword1", "keyword2"]
  }
]

Make questions:
- Specific to their experience
- Progressive in difficulty
- Realistic for the role
- Open-ended to encourage detailed responses`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert technical interviewer. Generate realistic interview questions. Return a JSON object with a "questions" array.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    console.log('[Question Generator] Raw response:', completion.choices[0].message.content.substring(0, 500));

    const response = JSON.parse(completion.choices[0].message.content);
    
    console.log('[Question Generator] Parsed response keys:', Object.keys(response));
    
    // Handle different response formats
    let questions = [];
    
    if (Array.isArray(response)) {
      questions = response;
    } else if (response.questions && Array.isArray(response.questions)) {
      questions = response.questions;
    } else if (response.data && Array.isArray(response.data)) {
      questions = response.data;
    } else {
      console.error('[Question Generator] Unexpected response format:', response);
      return generateFallbackQuestions(role, questionCount);
    }
    
    console.log('[Question Generator] Extracted questions count:', questions.length);
    
    if (questions.length === 0) {
      console.error('[Question Generator] No questions generated, using fallback');
      return generateFallbackQuestions(role, questionCount);
    }
    
    // Validate question structure
    const validQuestions = questions
      .filter(q => q.questionText || q.question_text || q.text)
      .map((q, index) => ({
        questionNumber: q.questionNumber || q.question_number || index + 1,
        questionText: q.questionText || q.question_text || q.text,
        category: q.category || 'technical',
        difficulty: q.difficulty || 'medium',
        expectedKeywords: q.expectedKeywords || q.expected_keywords || []
      }));
    
    console.log('[Question Generator] Valid questions:', validQuestions.length);

    return validQuestions.slice(0, questionCount);
  } catch (error) {
    console.error('Question generation error:', error);
    
    // Fallback questions if API fails
    return generateFallbackQuestions(role, questionCount);
  }
}

/**
 * Fallback questions if API fails
 */
function generateFallbackQuestions(role, count) {
  const fallback = [
    {
      questionNumber: 1,
      questionText: 'Tell me about yourself and your background in this field.',
      category: 'behavioral',
      difficulty: 'easy',
      expectedKeywords: ['experience', 'background', 'skills'],
    },
    {
      questionNumber: 2,
      questionText: `Why are you interested in the ${role} position?`,
      category: 'behavioral',
      difficulty: 'easy',
      expectedKeywords: ['motivation', 'interest', 'passion'],
    },
    {
      questionNumber: 3,
      questionText: 'What are your key strengths and how do they apply to this role?',
      category: 'behavioral',
      difficulty: 'medium',
      expectedKeywords: ['strengths', 'skills', 'value'],
    },
    {
      questionNumber: 4,
      questionText: 'Describe a challenging project you worked on recently.',
      category: 'behavioral',
      difficulty: 'medium',
      expectedKeywords: ['challenge', 'problem', 'solution'],
    },
    {
      questionNumber: 5,
      questionText: 'How do you stay updated with the latest technologies in your field?',
      category: 'technical',
      difficulty: 'easy',
      expectedKeywords: ['learning', 'technology', 'development'],
    },
  ];

  return fallback.slice(0, count);
}

/**
 * Generate follow-up question based on previous response
 */
async function generateFollowUpQuestion(previousQuestion, userResponse, context) {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an interviewer. Generate a natural follow-up question based on the candidate\'s response.',
        },
        {
          role: 'user',
          content: `Previous Question: ${previousQuestion}
Candidate Response: ${userResponse}

Generate ONE follow-up question that digs deeper or clarifies. Return ONLY a JSON object:
{
  "questionText": "The follow-up question",
  "category": "follow_up"
}`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.6,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(completion.choices[0].message.content);
  } catch (error) {
    console.error('Follow-up generation error:', error);
    return null;
  }
}

module.exports = {
  generateQuestions,
  generateFollowUpQuestion,
};
