const { OpenAI } = require('openai');
const logger = require('../utils/logger');

// Initialize OpenAI client
const aiClient = new OpenAI({
    baseURL: 'https://router.huggingface.co/v1',
    apiKey: process.env.HUGGINGFACE_API_KEY,
});

const analyzeSkillGap = async (req, res) => {
    try {
        const { targetRole, currentSkills = [] } = req.body;

        if (!targetRole) {
            return res.status(400).json({ success: false, error: 'Target role is required' });
        }

        const prompt = `
      Act as a senior career coach and technical interviewer.
      User wants to become a: "${targetRole}".
      
      Analyze the key skills required for this role in the modern market (2024-2025).
      Identify 3-5 critical "Skill Gaps" that are often missing or crucial.
      
      Return a JSON object with this structure:
      {
        "roleAnalysis": "Brief 1-sentence overview of the role state.",
        "gaps": [
          {
            "skill": "Skill Name",
            "criticality": "High" | "Medium",
            "reason": "Why this is needed",
            "icon": "A single emoji representing this skill"
          }
        ],
        "recommendedPath": ["Step 1 title", "Step 2 title", "Step 3 title"]
      }
      
      Return ONLY valid JSON.
    `;

        const completion = await aiClient.chat.completions.create({
            model: 'Qwen/Qwen2.5-72B-Instruct',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.7,
            max_tokens: 1024,
        });

        const responseText = completion.choices[0].message.content.trim();
        const cleanJson = responseText.replace(/```json\n?|\n?```/g, '').trim();
        const data = JSON.parse(cleanJson);

        res.json({ success: true, data });

    } catch (error) {
        logger.error('Skill Analysis Error:', error);
        res.status(500).json({ success: false, error: 'Failed to analyze skill gap.' });
    }
};

module.exports = {
    analyzeSkillGap
};
