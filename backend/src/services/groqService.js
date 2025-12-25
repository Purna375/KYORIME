const { OpenAI } = require('openai');
const logger = require('../utils/logger');

// Groq uses OpenAI-compatible API surface
const groqClient = new OpenAI({
  baseURL: 'https://api.groq.com/openai/v1',
  apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `You are an assessment generator. Generate exactly 30 multiple choice questions for the given role.

Requirements:
- 10 basic difficulty questions
- 10 intermediate difficulty questions  
- 10 advanced difficulty questions
- Each question has exactly 4 options
- Return ONLY valid JSON, no markdown blocks, no explanations

JSON format (return exactly this structure):
{
  "questions": [
    {
      "id": 1,
      "question_type": "mcq",
      "difficulty_level": "basic",
      "skill_tested": "Core Knowledge",
      "time_limit": 90,
      "points": 1,
      "question_text": "Question here?",
      "options": [
        {"text": "Option A"},
        {"text": "Option B"},
        {"text": "Option C"},
        {"text": "Option D"}
      ],
      "correct_answer": "Option A",
      "explanation": "Brief explanation"
    }
  ]
}

Important:
- correct_answer must exactly match one of the option texts
- Use double quotes only
- No trailing commas
- Keep explanations under 150 characters`;

/**
 * Generate 30 assessment questions via Groq for a given role name.
 * @param {string} roleName
 * @returns {Promise<{questions: any[]}>}
 */
async function generateAssessmentQuestions(roleName) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not configured');
  }

  const userPrompt = `Generate 30 multiple choice questions for role: ${roleName}`;
  const maxRetries = 3;
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      logger.info(`Groq generation attempt ${attempt}/${maxRetries} for role: ${roleName}`);
      
      const completion = await groqClient.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.2, // Very low for consistent JSON
        max_tokens: 8000,
        response_format: { type: 'json_object' }, // Force JSON mode
      });

      const content = completion.choices?.[0]?.message?.content || '';
      logger.info(`Groq response length: ${content.length} chars`);
      
      let parsed;
      try {
        // Direct parse
        parsed = JSON.parse(content);
      } catch (e) {
        logger.warn(`JSON parse attempt ${attempt} failed, trying cleanup:`, e.message);
        
        // Extract from markdown code blocks if present
        let cleanContent = content;
        const codeBlockMatch = content.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
        if (codeBlockMatch) {
          cleanContent = codeBlockMatch[1];
        }
        
        // Fix common JSON issues
        cleanContent = cleanContent
          .replace(/,(\s*[}\]])/g, '$1') // Remove trailing commas
          .replace(/([{,]\s*)(\w+):/g, '$1"$2":') // Quote unquoted keys
          .replace(/:\s*'([^']*)'/g, ': "$1"') // Replace single quotes
          .trim();
        
        parsed = JSON.parse(cleanContent);
      }

      // Validate structure
      if (!parsed?.questions || !Array.isArray(parsed.questions)) {
        throw new Error('Response missing questions array');
      }

      if (parsed.questions.length !== 30) {
        logger.warn(`Expected 30 questions, got ${parsed.questions.length}`);
      }

      // Normalize and validate each question
      const questions = parsed.questions.map((q, idx) => {
        // Validate required MCQ fields
        if (!q.question_text || !Array.isArray(q.options) || q.options.length < 2) {
          throw new Error(`Question ${idx + 1} missing required fields`);
        }

        return {
          id: q.id ?? idx + 1,
          question_type: 'mcq',
          difficulty_level: q.difficulty_level || 'basic',
          skill_tested: q.skill_tested || roleName,
          time_limit: q.time_limit ?? 90,
          points: q.points ?? (q.difficulty_level === 'advanced' ? 3 : q.difficulty_level === 'intermediate' ? 2 : 1),
          question_text: q.question_text,
          options: q.options,
          correct_answer: q.correct_answer || q.options[0]?.text,
          problem_text: null,
          language: null,
          starter_code: null,
          test_cases: null,
          explanation: q.explanation || '',
        };
      });

      logger.info(`Successfully generated ${questions.length} questions for ${roleName}`);
      return { questions };

    } catch (error) {
      lastError = error;
      logger.error(`Groq attempt ${attempt} failed:`, error.message);
      
      if (attempt < maxRetries) {
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  // All retries failed
  logger.error('All Groq generation attempts failed:', lastError);
  throw new Error(`Failed to generate questions after ${maxRetries} attempts: ${lastError.message}`);
}

module.exports = { generateAssessmentQuestions };
