const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/config');
const apiResponse = require('../utils/apiResponse');
const asyncHandler = require('express-async-handler');

// Initialize Gemini API with your API key
const genAI = new GoogleGenerativeAI(config.geminiApiKey);

/**
 * Generate AI-enhanced content for resumes
 * @route POST /api/ai/enhance
 * @access Private
 */
const enhanceContent = asyncHandler(async (req, res) => {
  const { sectionType, currentText } = req.body;
  
  if (!sectionType) {
    return apiResponse.error(res, 400, 'Section type is required');
  }
  
  // Create prompt based on section type
  let prompt = '';
  
  switch (sectionType) {
    case 'summary':
      prompt = `Write a professional resume summary that highlights expertise and achievements. ${currentText ? 'Enhance the following text: ' + currentText : 'Generate a professional summary for a resume.'}`;
      break;
    case 'experience':
      prompt = `Enhance this job description with action verbs and quantifiable achievements. ${currentText ? 'Improve the following work experience: ' + currentText : 'Generate a sample job description with achievements.'}`;
      break;
    case 'education':
      prompt = `Enhance this educational background description. ${currentText ? 'Improve the following education description: ' + currentText : 'Generate a sample education description for a resume.'}`;
      break;
    case 'project':
      prompt = `Write a compelling project description highlighting technologies and impact. ${currentText ? 'Enhance the following project description: ' + currentText : 'Generate a sample project description with technologies and achievements.'}`;
      break;
    default:
      prompt = `Enhance this text professionally for a resume. ${currentText ? 'Improve the following text: ' + currentText : 'Generate professional content for a resume.'}`;
  }
  
  try {
    // Get the Gemini Pro model
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
        // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const enhancedText = response.text();
    
    return apiResponse.success(res, 200, 'Content enhanced successfully', { enhancedText });
  } catch (error) {
    console.error('AI enhancement error:', error);
    return apiResponse.error(res, 500, 'Error generating AI content', error.message);
  }
});

/**
 * Generate a complete resume section from scratch
 * @route POST /api/ai/generate-section
 * @access Private
 */
const generateSection = asyncHandler(async (req, res) => {
  const { sectionType, userInfo } = req.body;
  
  if (!sectionType) {
    return apiResponse.error(res, 400, 'Section type is required');
  }
  
  // Create prompt based on section type and user info
  let prompt = '';
  const userContext = userInfo ? `for someone with the following background: ${JSON.stringify(userInfo)}` : '';
  
  switch (sectionType) {
    case 'summary':
      prompt = `Write a compelling professional summary for a resume ${userContext}. Make it concise, impactful, and highlight key strengths and expertise.`;
      break;
    case 'experience':
      prompt = `Generate a work experience description for a resume ${userContext}. Include job responsibilities and achievements with quantifiable results where possible.`;
      break;
    case 'skills':
      prompt = `Generate a comprehensive list of professional skills for a resume ${userContext}. Group them by categories like technical skills, soft skills, etc.`;
      break;
    default:
      prompt = `Generate professional resume content for the ${sectionType} section ${userContext}.`;
  }
  
  try {
    // Get the Gemini Pro model
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const generatedContent = response.text();
    
    return apiResponse.success(res, 200, 'Content generated successfully', { generatedContent });
  } catch (error) {
    console.error('AI generation error:', error);
    return apiResponse.error(res, 500, 'Error generating AI content', error.message);
  }
});

module.exports = {
  enhanceContent,
  generateSection
};