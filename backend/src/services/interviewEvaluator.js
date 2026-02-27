const { groq } = require('../config/groq');

/**
 * Evaluate interview response using AI
 */
async function evaluateResponse(question, userResponse, expectedKeywords, context) {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are an expert interview evaluator. Evaluate the candidate's response objectively.

Scoring criteria (0-100):
- Relevance (30%): How well does the answer address the question?
- Depth (25%): Level of detail and insight provided
- Clarity (20%): How clear and structured is the response?
- Technical Accuracy (15%): Correctness of technical details (if applicable)
- Communication (10%): Overall communication effectiveness

Return JSON with this structure:
{
  "score": 85,
  "breakdown": {
    "relevance": 90,
    "depth": 85,
    "clarity": 80,
    "technicalAccuracy": 85,
    "communication": 85
  },
  "strengths": ["specific strength 1", "specific strength 2"],
  "weaknesses": ["specific weakness 1"],
  "suggestions": ["actionable suggestion 1", "actionable suggestion 2"],
  "keywordsCovered": ["keyword1", "keyword2"]
}`,
        },
        {
          role: 'user',
          content: `Question: ${question}

Expected Keywords: ${expectedKeywords?.join(', ') || 'N/A'}

Candidate's Response: ${userResponse}

Evaluate this response and provide detailed feedback.`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.4,
      response_format: { type: 'json_object' },
    });

    const evaluation = JSON.parse(completion.choices[0].message.content);
    return evaluation;
  } catch (error) {
    console.error('Evaluation error:', error);
    
    // Fallback evaluation
    return {
      score: 75,
      breakdown: {
        relevance: 75,
        depth: 75,
        clarity: 75,
        technicalAccuracy: 75,
        communication: 75,
      },
      strengths: ['Provided relevant information'],
      weaknesses: ['Could provide more specific examples'],
      suggestions: ['Elaborate on key points with concrete examples'],
      keywordsCovered: [],
    };
  }
}

/**
 * Generate overall interview analytics
 */
async function generateInterviewAnalytics(responses, questions) {
  try {
    const totalScore = responses.reduce((sum, r) => sum + (r.evaluation_score || 0), 0);
    const avgScore = Math.round(totalScore / responses.length);

    // Analyze by category
    const categoryScores = {};
    responses.forEach((response, index) => {
      const category = questions[index]?.category || 'general';
      if (!categoryScores[category]) {
        categoryScores[category] = [];
      }
      categoryScores[category].push(response.evaluation_score || 0);
    });

    // Calculate category averages
    const communicationScore = avgScore; // Base score
    const technicalScore = categoryScores.technical
      ? Math.round(categoryScores.technical.reduce((a, b) => a + b, 0) / categoryScores.technical.length)
      : avgScore;
    const behavioralScore = categoryScores.behavioral
      ? Math.round(categoryScores.behavioral.reduce((a, b) => a + b, 0) / categoryScores.behavioral.length)
      : avgScore;

    // Collect all strengths and improvements
    const allStrengths = [];
    const allImprovements = [];

    responses.forEach(r => {
      if (r.evaluation_feedback?.strengths) {
        allStrengths.push(...r.evaluation_feedback.strengths);
      }
      if (r.evaluation_feedback?.weaknesses) {
        allImprovements.push(...r.evaluation_feedback.weaknesses);
      }
    });

    // Calculate speaking metrics
    const totalWords = responses.reduce((sum, r) => sum + (r.word_count || 0), 0);
    const totalDuration = responses.reduce((sum, r) => sum + (r.duration || 0), 0);
    const totalFillerWords = responses.reduce((sum, r) => sum + (r.filler_words_count || 0), 0);
    const avgResponseTime = Math.round(totalDuration / responses.length);
    const speakingPace = totalDuration > 0 ? Math.round((totalWords / totalDuration) * 60) : 0;

    return {
      overallScore: avgScore,
      communicationScore,
      technicalScore,
      confidenceScore: behavioralScore,
      strengths: [...new Set(allStrengths)].slice(0, 5), // Top 5 unique strengths
      improvements: [...new Set(allImprovements)].slice(0, 5), // Top 5 unique improvements
      avgResponseTime,
      totalWords,
      speakingPace,
      fillerWordsTotal: totalFillerWords,
    };
  } catch (error) {
    console.error('Analytics generation error:', error);
    throw error;
  }
}

/**
 * Generate comprehensive interview report
 */
async function generateInterviewReport(interview, questions, responses, analytics) {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are an expert career coach. Generate a comprehensive interview performance report.

Include:
- Overall performance summary
- Key strengths demonstrated
- Areas for improvement
- Specific actionable recommendations
- Next steps for interview preparation

Be encouraging but honest. Focus on growth.`,
        },
        {
          role: 'user',
          content: `Generate a report for:
Role: ${interview.role}
Overall Score: ${analytics.overallScore}/100
Communication: ${analytics.communicationScore}/100
Technical: ${analytics.technicalScore}/100
Questions Answered: ${responses.length}

Return JSON:
{
  "summary": "Overall performance summary (3-4 sentences)",
  "keyHighlights": ["highlight1", "highlight2", "highlight3"],
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "nextSteps": ["step1", "step2"]
}`,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.6,
      response_format: { type: 'json_object' },
    });

    return JSON.parse(completion.choices[0].message.content);
  } catch (error) {
    console.error('Report generation error:', error);
    return {
      summary: 'You completed the interview successfully.',
      keyHighlights: ['Demonstrated relevant experience', 'Communicated clearly'],
      recommendations: ['Practice more technical questions', 'Provide more specific examples'],
      nextSteps: ['Review feedback', 'Practice again'],
    };
  }
}

module.exports = {
  evaluateResponse,
  generateInterviewAnalytics,
  generateInterviewReport,
};
