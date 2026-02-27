const { OpenAI } = require('openai');
const logger = require('../utils/logger');

// Initialize Grok client (uses OpenAI-compatible API)
let grokClient;
try {
  if (!process.env.GROQ_API_KEY) {
    logger.warn('GROQ_API_KEY not set - AI course generation will not work');
  }
  grokClient = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1'
  });
} catch (error) {
  logger.error('Failed to initialize Grok client:', error.message);
}

/**
 * Generate course layout using Grok AI
 * @param {Object} params - Course generation parameters
 * @returns {Promise<Object>} Generated course structure
 */
const generateCourseLayout = async ({ topic, description, level, duration, numberOfChapters, videoIncluded }) => {
  try {
    if (!grokClient) {
      throw new Error('Grok client not initialized');
    }

    const prompt = `You are an expert curriculum designer and educator. Create a comprehensive course layout.

Course Requirements:
- Topic: ${topic}
- Description: ${description || 'Create a comprehensive introduction to this topic'}
- Difficulty Level: ${level}
- Target Duration: ${duration}
- Number of Chapters: ${numberOfChapters}
- Include Videos: ${videoIncluded ? 'Yes' : 'No'}

Generate a course structure in the following JSON format (respond with ONLY valid JSON, no markdown):

{
  "course_name": "Engaging course title",
  "description": "Comprehensive 2-3 sentence course description",
  "chapters": [
    {
      "chapter_name": "Chapter title",
      "about": "Brief 1-2 sentence description of what this chapter covers",
      "duration": "Estimated time (e.g., '20 minutes', '45 minutes')"
    }
  ],
  "topic": "${topic}",
  "level": "${level}",
  "duration": "${duration}",
  "number_of_chapters": ${numberOfChapters}
}

Requirements:
1. Create exactly ${numberOfChapters} chapters
2. Each chapter should build progressively on previous ones
3. Chapter durations should be realistic and add up to approximately ${duration}
4. Content should match ${level} difficulty level
5. Make the course name engaging and descriptive
6. Ensure chapters cover the topic comprehensively

Return ONLY the JSON object, no additional text or formatting.`;

    const completion = await grokClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile', // Best Grok model for structured output
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 2048,
      response_format: { type: "json_object" }
    });

    const aiResponse = completion.choices[0].message.content.trim();

    // Clean up response
    let text = aiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // Parse JSON
    const courseData = JSON.parse(text);

    // Validate structure
    if (!courseData.course_name || !courseData.chapters || !Array.isArray(courseData.chapters)) {
      throw new Error('Invalid course structure generated');
    }

    logger.info(`Generated course layout: ${courseData.course_name} with ${courseData.chapters.length} chapters`);

    return courseData;
  } catch (error) {
    logger.error('Grok AI Error (Course Layout):', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    throw new Error(`Failed to generate course layout with AI: ${error.message}`);
  }
};

/**
 * Generate detailed course content for a chapter with YouTube search queries
 * @param {Object} params - Chapter content generation parameters
 * @returns {Promise<Object>} Generated chapter content
 */
const generateChapterContent = async ({ courseName, chapterName, chapterAbout, level, topic }) => {
  try {
    logger.info(`Starting AI generation for chapter: ${chapterName}`);

    if (!grokClient) {
      const error = new Error('Grok client not initialized - check GROQ_API_KEY in .env');
      logger.error(error.message);
      throw error;
    }

    const prompt = `You are an expert educator creating detailed course content.

Course: ${courseName}
Chapter: ${chapterName}
Chapter Overview: ${chapterAbout}
Difficulty Level: ${level}
Main Topic: ${topic}

Generate comprehensive chapter content in the following JSON format (respond with ONLY valid JSON):

{
  "content": "Detailed educational content in markdown format. Include:
    - Introduction to the chapter topic
    - Key concepts explained clearly
    - 2-3 practical examples or use cases
    - Best practices and tips
    - Common pitfalls to avoid
    - Summary/conclusion
    Make it ${level} level appropriate. Use markdown formatting (headers, lists, code blocks if relevant).",
  "youtube_search_queries": [
    "Specific search query 1 for finding relevant tutorial videos",
    "Specific search query 2 for finding relevant tutorial videos",
    "Specific search query 3 for finding relevant tutorial videos"
  ],
  "key_takeaways": [
    "Key point 1",
    "Key point 2",
    "Key point 3"
  ]
}

Requirements:
1. Content should be 300-500 words
2. Use proper markdown formatting
3. Make it engaging and educational
4. YouTube search queries should be specific and likely to find high-quality educational videos
5. Match the ${level} difficulty level

Return ONLY the JSON object.`;

    const completion = await grokClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4096, // Increased for longer content
      response_format: { type: "json_object" }
    });

    logger.info(`AI API call successful for chapter: ${chapterName}`);

    const aiResponse = completion.choices[0].message.content.trim();
    logger.info(`AI response length: ${aiResponse.length} characters`);

    // Clean up response
    let text = aiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    // Attempt to fix common JSON issues (newlines in strings) if simple parse fails
    let contentData;
    try {
      contentData = JSON.parse(text);
    } catch (parseError) {
      logger.warn(`Initial JSON parse failed: ${parseError.message}. Attempting to sanitize.`);
      // Basic sanitization: Escape control characters in strings? 
      // A simple fix for newlines in JSON strings is tricky with regex. 
      // We might just try a dangerous fallback or rely on JSON mode working next time.
      // For now, let's try to pass the error up but maybe log the text for debugging
      logger.error('Failed JSON text:', text.substring(0, 500) + '...');
      throw parseError;
    }

    if (!contentData.content) {
      throw new Error('AI response missing content field');
    }

    logger.info(`Successfully parsed content for chapter: ${chapterName}, content length: ${contentData.content.length}`);

    return contentData;
  } catch (error) {
    logger.error('Grok AI Error (Chapter Content):', {
      chapterName,
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: error.code,
      response: error.response?.data
    });
    throw new Error(`Failed to generate chapter content with AI: ${error.message}`);
  }
};

/**
 * General purpose content generation
 * @param {string} prompt - Prompt to send to AI
 * @returns {Promise<string>} Generated text content
 */
const generateContent = async (prompt) => {
  try {
    if (!grokClient) {
      throw new Error('Grok client not initialized');
    }

    const completion = await grokClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    logger.error('AI Generation Error:', error);
    throw error;
  }
};

/**
 * Analyze resume readiness for a specific role
 * @param {string} resumeText - Extracted text from resume
 * @param {string} targetRole - Job role to evaluate against
 * @returns {Promise<Object>} Analysis result
 */
const analyzeResume = async (resumeText, targetRole) => {
  try {
    if (!grokClient) {
      throw new Error('Grok client not initialized');
    }

    const prompt = `You are an expert AI Career Coach and Resume Analyst.
    
    Task: Evaluate the provided resume text specifically for the role of: "${targetRole}".
    
    Resume Text:
    """
    ${resumeText.substring(0, 15000)}
    """
    
    Analyze the resume against the target role requirements and provide a structured JSON response (valid JSON only, no markdown).
    
    The response MUST follow this exact structure:
    {
      "score": <number 0-100 based on readiness>,
      "summary": "<Brief executive summary of readiness>",
      "skill_analysis": {
         "match_score": <number 0-100>,
         "found_skills": ["skill1", "skill2"],
         "missing_critical_skills": ["skill3", "skill4"]
      },
      "evidence_validation": [
         {
            "skill": "<skill name>",
            "status": "Demonstrated" | "Mentioned" | "Claimed",
            "proof": "<quote from resume or reasoning>"
         }
      ],
      "gaps": [
         "<gap 1>",
         "<gap 2>"
      ],
      "consistency_check": {
         "score": <number 0-100>,
         "issues": ["<issue 1>", "<issue 2>"]
      },
      "improvement_suggestions": [
         {
            "section": "<e.g., Experience>",
            "current": "<original text or description>",
            "suggestion": "<improved version>",
            "reason": "<why this improves it>"
         }
      ]
    }
    
    Criteria for Score:
    - 90-100: Job Ready (Strong evidence, critical skills present)
    - 70-89: Good (Some gaps, but strong foundation)
    - 50-69: Average (Missing critical evidence or skills)
    - <50: Needs Work (Not ready for this role)
    
    Return ONLY valid JSON.`;

    const completion = await grokClient.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 4096,
      response_format: { type: "json_object" }
    });

    const aiResponse = completion.choices[0].message.content.trim();
    const text = aiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    return JSON.parse(text);
  } catch (error) {
    logger.error('Resume Analysis Error:', error);
    throw new Error(`Failed to analyze resume: ${error.message}`);
  }
};

module.exports = {
  generateCourseLayout,
  generateChapterContent,
  generateContent,
  analyzeResume
};
