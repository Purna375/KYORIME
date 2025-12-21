const { OpenAI } = require('openai');
const logger = require('../utils/logger');

// Initialize OpenAI client with Hugging Face router
const client = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1',
  apiKey: process.env.HUGGINGFACE_API_KEY,
});

/**
 * Generate content using Hugging Face Router API (OpenAI-compatible)
 * @param {string} prompt - The prompt to send to Hugging Face
 * @param {string} model - The model to use (default: deepseek-ai/DeepSeek-V3)
 * @returns {Promise<string>} - The generated content
 */
const generateContent = async (
  prompt,
  model = 'deepseek-ai/DeepSeek-V3'
) => {
  try {
    if (!process.env.HUGGINGFACE_API_KEY) {
      throw new Error('HUGGINGFACE_API_KEY is not configured');
    }

    const chatCompletion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 4096,
      temperature: 0.7,
    });

    const content = chatCompletion.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('No content in response');
    }

    return content;
  } catch (error) {
    logger.error('Hugging Face API error:', error);
    throw new Error(`Failed to generate content: ${error.message}`);
  }
};

/**
 * Generate content with streaming
 * @param {string} prompt - The prompt to send to Hugging Face
 * @param {Function} onChunk - Callback for each chunk
 * @param {string} model - The model to use
 */
const generateContentStream = async (prompt, onChunk, model = 'deepseek-ai/DeepSeek-V3') => {
  try {
    const stream = await client.chat.completions.create({
      model,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      max_tokens: 4096,
      temperature: 0.7,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        onChunk(content);
      }
    }
  } catch (error) {
    logger.error('Hugging Face streaming error:', error);
    throw new Error(`Failed to generate streaming content: ${error.message}`);
  }
};

module.exports = {
  generateContent,
  generateContentStream,
};
