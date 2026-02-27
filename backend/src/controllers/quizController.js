const { supabaseAdmin } = require('../config/supabase');
const logger = require('../utils/logger');
const { OpenAI } = require('openai');
const { sendEmail } = require('../../services/emailService');

// Initialize Qwen via Hugging Face Router for quiz generation
const quizClient = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1',
  apiKey: process.env.HUGGINGFACE_API_KEY,
});

// Initialize different model for feedback
const feedbackClient = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1',
  apiKey: process.env.HUGGINGFACE_API_KEY,
});

/**
 * Generate quiz questions based on user input
 */
const generateQuiz = async (req, res) => {
  try {
    const { topic, difficulty = 'medium', numQuestions = 10, timeLimit, userId } = req.body;

    if (!topic) {
      return res.status(400).json({
        success: false,
        error: 'Topic is required',
      });
    }

    logger.info(`Generating quiz: ${topic}, ${difficulty}, ${numQuestions} questions`);

    // Create AI prompt for quiz generation based on topic type
    const isCoding = topic.toLowerCase().includes('code') || topic.toLowerCase().includes('programming') || topic.toLowerCase().includes('javascript') || topic.toLowerCase().includes('python') || topic.toLowerCase().includes('algorithm');
    const isFillInBlank = isCoding || topic.toLowerCase().includes('fill') || topic.toLowerCase().includes('blank');
    
    const questionFormat = isFillInBlank ? `
Each question can be:
- Multiple choice with 4 options, OR
- Fill in the blank (leave options empty array, user types answer)

For fill-in-blank:
- question_text: Question with _____ for blank
- options: []
- correct_answer: The expected answer (case-insensitive)
- explanation: Brief explanation

For multiple choice:
- question_text: The question
- options: ["option1", "option2", "option3", "option4"]
- correct_answer: The correct option text (must match one of the options exactly)
- explanation: Brief explanation` : `
Each question must have:
- question_text: The question
- options: Array of 4 options (strings)
- correct_answer: The correct option text (must match one of the options exactly)
- explanation: Brief explanation`;

    const prompt = `Generate a quiz with exactly ${numQuestions} questions about "${topic}" at ${difficulty} difficulty level.

CRITICAL: Return ONLY valid JSON with no markdown, no explanations.

${questionFormat}

Format:
{
  "questions": [
    {
      "question_text": "...",
      "options": ["option1", "option2", "option3", "option4"],
      "correct_answer": "option1",
      "explanation": "..."
    }
  ]
}

${isCoding ? 'Include practical coding questions with fill-in-blanks and multiple choice. Focus on syntax, concepts, and best practices.' : ''}
Make questions clear, educational, and appropriate for ${difficulty} level.`;

    const startTime = Date.now();

    // Generate quiz using Qwen
    const completion = await quizClient.chat.completions.create({
      model: 'Qwen/Qwen2.5-72B-Instruct',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: 'json_object' },
    });

    const aiResponse = completion.choices[0].message.content;
    const generationTime = Date.now() - startTime;
    logger.info(`Quiz generated in ${generationTime}ms`);

    // Parse response
    let quizData;
    try {
      quizData = JSON.parse(aiResponse.trim());
      
      if (!quizData.questions || !Array.isArray(quizData.questions)) {
        throw new Error('Invalid quiz format');
      }
    } catch (parseError) {
      logger.error('Parse error:', parseError.message);
      return res.status(500).json({
        success: false,
        error: 'Failed to generate valid quiz. Please try again.',
      });
    }

    // Create quiz ID
    const quizId = `quiz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Store quiz in database
    try {
      const { error: quizError } = await supabaseAdmin
        .from('quizzes')
        .insert({
          id: quizId,
          user_id: userId || null,
          title: `${topic} Quiz`,
          description: `A ${difficulty} level quiz about ${topic}`,
          topic,
          difficulty,
          num_questions: quizData.questions.length,
          time_limit: timeLimit || null,
        });

      if (quizError) {
        logger.error('Error saving quiz:', quizError);
        throw quizError;
      }

      // Store questions
      const questionsToInsert = quizData.questions.map((q, index) => ({
        id: `${quizId}_q${index + 1}`,
        quiz_id: quizId,
        question_text: q.question_text,
        options: q.options,
        correct_answer: q.correct_answer,
        explanation: q.explanation || '',
        points: 1,
        order_index: index + 1,
      }));

      const { error: questionsError } = await supabaseAdmin
        .from('quiz_questions')
        .insert(questionsToInsert);

      if (questionsError) {
        logger.error('Error saving questions:', questionsError);
        throw questionsError;
      }

      logger.info(`✓ Quiz created: ${quizId}`);

      return res.status(200).json({
        success: true,
        quiz: {
          id: quizId,
          title: `${topic} Quiz`,
          topic,
          difficulty,
          numQuestions: quizData.questions.length,
          timeLimit,
          createdAt: new Date().toISOString(),
        },
      });

    } catch (dbError) {
      logger.error('Database error:', dbError);
      return res.status(500).json({
        success: false,
        error: 'Failed to save quiz. Please try again.',
      });
    }

  } catch (error) {
    logger.error('Error generating quiz:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to generate quiz. Please try again.',
    });
  }
};

/**
 * Get quiz details (without correct answers for preview)
 */
const getQuiz = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: quiz, error: quizError } = await supabaseAdmin
      .from('quizzes')
      .select('*')
      .eq('id', id)
      .single();

    if (quizError || !quiz) {
      return res.status(404).json({
        success: false,
        error: 'Quiz not found',
      });
    }

    return res.status(200).json({
      success: true,
      quiz,
    });

  } catch (error) {
    logger.error('Error fetching quiz:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch quiz',
    });
  }
};

/**
 * Get quiz questions (without correct answers during quiz)
 */
const getQuizQuestions = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: questions, error } = await supabaseAdmin
      .from('quiz_questions')
      .select('id, question_text, options, points, order_index')
      .eq('quiz_id', id)
      .order('order_index', { ascending: true });

    if (error) {
      logger.error('Error fetching questions:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch questions',
      });
    }

    return res.status(200).json({
      success: true,
      questions,
    });

  } catch (error) {
    logger.error('Error fetching questions:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch questions',
    });
  }
};

/**
 * Submit quiz and generate feedback
 */
const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers, timeTaken, exitCount, userId } = req.body;

    if (!quizId || !answers) {
      return res.status(400).json({
        success: false,
        error: 'Quiz ID and answers are required',
      });
    }

    logger.info(`Submitting quiz: ${quizId}`);

    // Fetch correct answers
    const { data: questions, error: questionsError } = await supabaseAdmin
      .from('quiz_questions')
      .select('*')
      .eq('quiz_id', quizId)
      .order('order_index', { ascending: true });

    if (questionsError || !questions) {
      return res.status(404).json({
        success: false,
        error: 'Quiz not found',
      });
    }

    // Calculate score
    let correctCount = 0;
    let totalPoints = 0;
    const detailedAnswers = [];

    questions.forEach((question) => {
      const userAnswer = answers.find(a => a.questionId === question.id);
      const isCorrect = userAnswer?.selectedAnswer === question.correct_answer;
      
      if (isCorrect) {
        correctCount++;
        totalPoints += question.points;
      }

      detailedAnswers.push({
        questionId: question.id,
        questionText: question.question_text,
        userAnswer: userAnswer?.selectedAnswer || 'Not answered',
        correctAnswer: question.correct_answer,
        isCorrect,
        explanation: question.explanation,
      });
    });

    const percentage = ((correctCount / questions.length) * 100).toFixed(2);

    logger.info(`Score: ${correctCount}/${questions.length} (${percentage}%)`);

    // Generate AI feedback
    const feedbackPrompt = `Analyze this quiz performance and provide personalized feedback in structured JSON format.

Quiz Results:
- Score: ${correctCount}/${questions.length} (${percentage}%)
- Time taken: ${timeTaken ? Math.floor(timeTaken / 60) : 'N/A'} minutes
- Fullscreen exits: ${exitCount || 0}

Questions and Answers:
${detailedAnswers.map((a, i) => `
${i + 1}. ${a.questionText}
   User's answer: ${a.userAnswer}
   Correct answer: ${a.correctAnswer}
   Status: ${a.isCorrect ? '✓ Correct' : '✗ Incorrect'}
`).join('\n')}

CRITICAL: Return ONLY valid JSON with no markdown, no code blocks, no explanations.

Format:
{
  "overallAssessment": "Brief 2-3 sentence summary of performance",
  "strengths": [
    "First strength - specific topic/concept they mastered",
    "Second strength - another area of excellence",
    "Third strength if applicable"
  ],
  "areasForImprovement": [
    "First area - specific topic that needs work",
    "Second area - another concept to review",
    "Third area if applicable"
  ],
  "actionableTips": [
    "Specific tip #1 for improvement",
    "Specific tip #2 for improvement",
    "Specific tip #3 for improvement"
  ],
  "studyRecommendations": [
    "Resource or practice suggestion #1",
    "Resource or practice suggestion #2",
    "Resource or practice suggestion #3"
  ],
  "motivationalMessage": "Encouraging closing message (1-2 sentences)"
}

Be specific, actionable, and encouraging. Focus on concrete topics from the quiz.`;

    let feedback = '';
    try {
      const feedbackCompletion = await feedbackClient.chat.completions.create({
        model: 'meta-llama/Llama-3.3-70B-Instruct',
        messages: [{ role: 'user', content: feedbackPrompt }],
        temperature: 0.7,
        max_tokens: 1024,
      });

      const feedbackText = feedbackCompletion.choices[0].message.content;
      
      // Try to parse as JSON
      try {
        const feedbackJson = JSON.parse(feedbackText.trim());
        feedback = JSON.stringify(feedbackJson); // Store as JSON string
        logger.info('✓ Feedback generated (JSON format)');
      } catch (parseError) {
        // If not JSON, use as plain text
        feedback = feedbackText;
        logger.info('✓ Feedback generated (plain text)');
      }
    } catch (feedbackError) {
      logger.error('Error generating feedback:', feedbackError);
      // Provide structured fallback
      const fallbackFeedback = {
        overallAssessment: `You scored ${percentage}% on this quiz. ${
          percentage >= 80 ? 'Excellent work! You demonstrated strong understanding of the concepts.' : 
          percentage >= 60 ? 'Good effort! You have a solid foundation but there is room for improvement.' : 
          'Keep learning! This is a great starting point to identify areas that need more practice.'
        }`,
        strengths: percentage >= 50 ? [
          'Successfully completed the quiz',
          'Showed engagement with the material',
        ] : ['Completed the quiz attempt'],
        areasForImprovement: [
          'Review questions answered incorrectly',
          'Practice similar problems to build confidence',
          'Focus on understanding core concepts'
        ],
        actionableTips: [
          'Review the explanations for incorrect answers',
          'Take notes on topics you found challenging',
          'Try another quiz on this topic after studying'
        ],
        studyRecommendations: [
          'Revisit course materials on this topic',
          'Practice with additional exercises',
          'Seek help from instructors or peers if needed'
        ],
        motivationalMessage: 'Every quiz is a learning opportunity. Keep practicing and you will see improvement!'
      };
      feedback = JSON.stringify(fallbackFeedback);
    }

    // Save attempt to database
    const attemptId = `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    try {
      const { error: attemptError } = await supabaseAdmin
        .from('quiz_attempts')
        .insert({
          id: attemptId,
          quiz_id: quizId,
          user_id: userId || null,
          answers: detailedAnswers,
          score: correctCount,
          total_points: questions.length,
          percentage: parseFloat(percentage),
          time_taken: timeTaken || null,
          started_at: new Date(Date.now() - (timeTaken || 0) * 1000).toISOString(),
          submitted_at: new Date().toISOString(),
          feedback,
          exit_count: exitCount || 0,
          is_completed: true,
        });

      if (attemptError) {
        logger.error('Error saving attempt:', attemptError);
      } else {
        logger.info(`✓ Attempt saved: ${attemptId}`);
        
        // Send quiz completion email
        if (userId) {
          try {
            const { data: user } = await supabaseAdmin
              .from('users')
              .select('email, full_name')
              .eq('id', userId)
              .single();
            
            if (user) {
              const { data: quizData } = await supabaseAdmin
                .from('quizzes')
                .select('title, difficulty')
                .eq('id', quizId)
                .single();
              
              await sendEmail(user.email, 'quizComplete', {
                userName: user.full_name,
                quizTitle: quizData?.title || 'Quiz',
                score: correctCount,
                totalQuestions: questions.length,
                percentage: parseFloat(percentage),
                difficulty: quizData?.difficulty || 'standard',
                timeTaken: timeTaken ? Math.floor(timeTaken / 60) : 0,
                isPassed: parseFloat(percentage) >= 60
              });
              logger.info(`✓ Quiz completion email sent to ${user.email}`);
            }
          } catch (emailError) {
            logger.error('Failed to send quiz completion email:', emailError);
          }
        }
      }
    } catch (dbError) {
      logger.error('Database error:', dbError);
    }

    return res.status(200).json({
      success: true,
      result: {
        attemptId,
        score: correctCount,
        totalQuestions: questions.length,
        percentage: parseFloat(percentage),
        timeTaken,
        feedback,
        detailedAnswers,
      },
    });

  } catch (error) {
    logger.error('Error submitting quiz:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to submit quiz. Please try again.',
    });
  }
};

/**
 * Get user's quiz attempts
 */
const getUserAttempts = async (req, res) => {
  try {
    const { userId } = req.params;

    logger.info(`Fetching quiz attempts for user: ${userId}`);

    // Handle null or guest userId
    if (!userId || userId === 'null' || userId === 'undefined') {
      logger.info('No valid userId provided, returning empty attempts');
      return res.status(200).json({
        success: true,
        attempts: [],
      });
    }

    const { data: attempts, error } = await supabaseAdmin
      .from('quiz_attempts')
      .select(`
        *,
        quizzes (
          title,
          topic,
          difficulty
        )
      `)
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false });

    if (error) {
      logger.error('Error fetching attempts:', error);
      // Return empty array instead of error to prevent frontend crashes
      return res.status(200).json({
        success: true,
        attempts: [],
      });
    }

    logger.info(`✓ Found ${attempts?.length || 0} quiz attempts`);

    return res.status(200).json({
      success: true,
      attempts: attempts || [],
    });

  } catch (error) {
    logger.error('Error fetching attempts:', error);
    // Return empty array instead of error
    return res.status(200).json({
      success: true,
      attempts: [],
    });
  }
};

module.exports = {
  generateQuiz,
  getQuiz,
  getQuizQuestions,
  submitQuiz,
  getUserAttempts,
};
