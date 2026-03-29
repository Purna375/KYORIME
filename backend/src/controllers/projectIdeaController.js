const { generateContent } = require('../services/geminiService');
const logger = require('../utils/logger');
const { supabaseAdmin } = require('../config/supabase');
const { sendEmail } = require('../services/emailService');

const generateProjectIdeas = async (req, res) => {
  try {
    const { interests, skillLevel, techStack } = req.body;

    // Validate input
    if (!interests || !skillLevel) {
      return res.status(400).json({
        success: false,
        error: 'Please provide interests and skill level',
      });
    }

    // Create detailed prompt for AI
    const prompt = `Generate 10 unique and practical project ideas based on the following criteria:
    
Interest Areas: ${interests}
Skill Level: ${skillLevel}
Preferred Tech Stack: ${techStack || 'Any'}

For each project idea, provide the following in a structured JSON format:
1. projectTitle: A catchy and descriptive title
2. shortDescription: 2-3 sentences explaining what the project does
3. realWorldUseCase: Specific real-world scenario where this would be useful
4. difficultyLevel: One of [Beginner, Intermediate, Advanced]
5. requiredSkills: Array of 4-6 specific technical skills needed
6. estimatedTime: Realistic time estimate to complete (e.g., "2-3 weeks")
7. keyFeatures: Array of 4-5 main features to implement
8. learningOutcomes: Array of 3-4 things the developer will learn

Return ONLY a valid JSON array of 10 project ideas. No additional text or markdown.

Example format:
[
  {
    "projectTitle": "Smart Expense Tracker",
    "shortDescription": "A web app that automatically categorizes expenses and provides insights.",
    "realWorldUseCase": "Helps freelancers and small business owners track their spending patterns and prepare for tax season.",
    "difficultyLevel": "Intermediate",
    "requiredSkills": ["React", "Node.js", "MongoDB", "Chart.js", "JWT Authentication"],
    "estimatedTime": "3-4 weeks",
    "keyFeatures": ["Auto-categorization", "Visual dashboards", "Receipt scanning", "Budget alerts", "Export to CSV"],
    "learningOutcomes": ["Database design", "Data visualization", "File upload handling", "Real-time updates"]
  }
]`;

    // Generate ideas using Gemini
    const aiResponse = await generateContent(prompt);
    
    // Parse the AI response
    let projectIdeas;
    try {
      // Remove markdown code blocks if present
      let cleanedResponse = aiResponse.trim();
      if (cleanedResponse.startsWith('```json')) {
        cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanedResponse.startsWith('```')) {
        cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
      }
      
      projectIdeas = JSON.parse(cleanedResponse);
      
      // Validate that we got an array
      if (!Array.isArray(projectIdeas)) {
        throw new Error('Response is not an array');
      }
      
      // Ensure we have at least some ideas
      if (projectIdeas.length === 0) {
        throw new Error('No project ideas generated');
      }
      
    } catch (parseError) {
      logger.error('Failed to parse AI response:', parseError);
      logger.error('Raw AI response:', aiResponse);
      
      return res.status(500).json({
        success: false,
        error: 'Failed to generate valid project ideas. Please try again.',
      });
    }

    logger.info(`Generated ${projectIdeas.length} project ideas for skill level: ${skillLevel}`);

    // Send project ideas generated email (best effort)
    try {
      const userId = req.user?.id || req.user?.userId;
      if (userId) {
        const { data: user } = await supabaseAdmin
          .from('users')
          .select('email, full_name')
          .eq('id', userId)
          .single();

        if (user?.email) {
          await sendEmail(user.email, 'projectIdeasGenerated', {
            full_name: user.full_name,
            count: projectIdeas.length,
            domain: interests,
            topTitle: projectIdeas[0]?.projectTitle || projectIdeas[0]?.title || null,
          });
        }
      }
    } catch (emailError) {
      logger.warn('Failed to send project ideas generated email:', emailError);
    }

    return res.status(200).json({
      success: true,
      ideas: projectIdeas,
      metadata: {
        interests,
        skillLevel,
        techStack: techStack || 'Any',
        generatedAt: new Date().toISOString(),
      },
    });

  } catch (error) {
    logger.error('Error generating project ideas:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate project ideas. Please try again.',
    });
  }
};

module.exports = {
  generateProjectIdeas,
};
