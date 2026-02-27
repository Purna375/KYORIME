const { supabaseAdmin } = require('../config/supabase');
const { success: successResponse, error: errorResponse } = require('../utils/response');
const { generateAssessmentQuestions } = require('../services/groqService');
const { NodeVM } = require('vm2');
const crypto = require('crypto');
const { sendEmail } = require('../../services/emailService');

// Encryption keys (should be in env vars in production)
const ENCRYPTION_KEY = process.env.JWT_SECRET ?
  crypto.createHash('sha256').update(String(process.env.JWT_SECRET)).digest('base64').substr(0, 32) :
  '12345678901234567890123456789012'; // 32 chars
const IV_LENGTH = 16;

const encrypt = (text) => {
  if (!text) return null;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
};

const decrypt = (text) => {
  if (!text) return null;
  const textParts = text.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encryptedText = Buffer.from(textParts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
};

/**
 * Get assessment questions for a specific role
 */
const getAssessmentQuestions = async (req, res) => {
  try {
    const { roleId } = req.params;
    const userId = req.user.id;

    const roleName = req.query.role || req.params.roleId; // prefer role query; param kept for backward compat

    if (!roleName) {
      return errorResponse(res, 'Role name is required', 400);
    }

    // If numeric id provided, discourage and require role name
    if (!isNaN(Number(roleName))) {
      return errorResponse(res, 'Please provide role name via ?role=Your Role', 400);
    }

    const { questions } = await generateAssessmentQuestions(String(roleName));

    // Hide correct answers for MCQ in client response but include encrypted version for verification
    const questionsForUser = questions.map(q => ({
      id: q.id,
      question_type: q.question_type,
      difficulty_level: q.difficulty_level,
      skill_tested: q.skill_tested,
      time_limit: q.time_limit,
      points: q.points,
      question_text: q.question_text,
      options: q.options,
      // coding fields
      problem_text: q.problem_text,
      language: q.language,
      starter_code: q.starter_code,
      test_cases: q.test_cases,
      // Securely pass correct answer
      encrypted_answer: encrypt(q.correct_answer)
    }));

    return successResponse(res, {
      questions: questionsForUser,
      total: questionsForUser.length
    });
  } catch (error) {
    console.error('Error fetching assessment questions:', error);
    return errorResponse(res, 'Failed to fetch assessment questions', 500);
  }
};

/**
 * Start a new assessment
 */
const startAssessment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { role_name, assessment_type } = req.body;

    if (!role_name) {
      return errorResponse(res, 'Role name is required', 400);
    }

    // Ensure job_roles entry exists for this role_name
    let roleIdValue = null;
    const { data: existingRole } = await supabaseAdmin
      .from('job_roles')
      .select('id')
      .eq('role_name', role_name)
      .single();

    if (existingRole?.id) {
      roleIdValue = existingRole.id;
    } else {
      // Use UPSERT to handle duplicates gracefully
      const { data: newRole, error: roleError } = await supabaseAdmin
        .from('job_roles')
        .upsert(
          { role_name, role_category: 'custom', description: null, required_skills: null },
          { onConflict: 'role_name', ignoreDuplicates: false }
        )
        .select('id')
        .single();
      if (roleError) {
        // If still fails, try to fetch again (race condition)
        const { data: refetchRole } = await supabaseAdmin
          .from('job_roles')
          .select('id')
          .eq('role_name', role_name)
          .single();
        roleIdValue = refetchRole?.id;
        if (!roleIdValue) throw roleError;
      } else {
        roleIdValue = newRole.id;
      }
    }

    const { data: assessment, error } = await supabaseAdmin
      .from('user_assessments')
      .insert({
        user_id: userId,
        role_id: roleIdValue,
        assessment_type: assessment_type || 'initial',
        status: 'in_progress',
        started_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    return successResponse(res, {
      assessment,
      message: 'Assessment started successfully'
    });
  } catch (error) {
    console.error('Error starting assessment:', error);
    return errorResponse(res, 'Failed to start assessment', 500);
  }
};

/**
 * Submit assessment answers
 */
const submitAssessment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { assessment_id, answers, time_taken } = req.body;

    if (!assessment_id || !answers || !Array.isArray(answers)) {
      return errorResponse(res, 'Invalid assessment submission data', 400);
    }

    // Verify assessment belongs to user
    const { data: assessment, error: assessmentError } = await supabaseAdmin
      .from('user_assessments')
      .select('*, role_id')
      .eq('id', assessment_id)
      .eq('user_id', userId)
      .single();

    if (assessmentError || !assessment) {
      return errorResponse(res, 'Assessment not found', 404);
    }

    // Since questions are AI-generated and not stored in DB, the client must send
    // minimal question context for evaluation when needed (coding test cases).
    // For MCQs, each answer includes the selected option string and the question payload
    // with correct_answer for evaluation. For coding, include starter test_cases.

    // Calculate scores
    let totalScore = 0;
    let correctAnswers = 0;
    let basicCorrect = 0;
    let intermediateCorrect = 0;
    let advancedCorrect = 0;

    const answerRecords = [];

    // Evaluate each answer
    for (const answer of answers) {
      const q = answer.question; // client should send {question: {...}}
      if (!q) continue;

      let isCorrect = false;
      let qPoints = q.points || 1;

      if (q.question_type === 'mcq') {
        const correct = decrypt(q.encrypted_answer);
        if (correct) {
          isCorrect = (answer.user_answer === correct);
        } else {
          // Fallback if no encrypted answer (shouldn't happen with new logic)
          isCorrect = (answer.user_answer === q.correct_answer);
        }
      } else if (q.question_type === 'coding' && q.language === 'javascript') {
        // Evaluate using VM2
        try {
          const vm = new NodeVM({
            console: 'redirect',
            sandbox: {},
            require: false,
            wrapper: 'commonjs'
          });
          const exported = vm.run(answer.code || q.starter_code || '', 'vm.js');
          const solve = typeof exported === 'function' ? exported : exported?.solve;
          if (typeof solve !== 'function') throw new Error('solve() not found');

          let allPass = true;
          for (const tc of q.test_cases || []) {
            const input = tc.input;
            const expected = tc.expected;
            const output = Array.isArray(input) ? solve(...input) : solve(input);
            const ok = JSON.stringify(output) === JSON.stringify(expected);
            if (!ok) { allPass = false; break; }
          }
          isCorrect = allPass;
        } catch (e) {
          isCorrect = false;
        }
      }

      if (isCorrect) {
        totalScore += qPoints;
        correctAnswers++;

        if (q.difficulty_level === 'basic') basicCorrect++;
        else if (q.difficulty_level === 'intermediate') intermediateCorrect++;
        else if (q.difficulty_level === 'advanced') advancedCorrect++;
      }

      answerRecords.push({
        assessment_id: assessment_id,
        question_id: answer.question_id || null,
        user_answer: answer.user_answer || null,
        is_correct: isCorrect,
        time_taken: answer.time_taken || 0
      });
    }

    // Save all answers
    const { error: answersError } = await supabaseAdmin
      .from('user_assessment_answers')
      .insert(answerRecords);

    if (answersError) throw answersError;

    // Update assessment with results
    const { data: updatedAssessment, error: updateError } = await supabaseAdmin
      .from('user_assessments')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        total_score: totalScore,
        correct_answers: correctAnswers,
        time_taken: time_taken || 0,
        basic_correct: basicCorrect,
        intermediate_correct: intermediateCorrect,
        advanced_correct: advancedCorrect
      })
      .eq('id', assessment_id)
      .select()
      .single();

    if (updateError) throw updateError;

    // Calculate job readiness score
    const jobReadinessScore = await calculateJobReadinessScore(
      userId,
      assessment.role_id,
      assessment_id,
      {
        totalScore,
        correctAnswers,
        basicCorrect,
        intermediateCorrect,
        advancedCorrect,
        totalQuestions: answers.length
      }
    );

    // Send assessment completion email
    try {
      const { data: user } = await supabaseAdmin
        .from('users')
        .select('email, full_name')
        .eq('id', userId)
        .single();

      if (user && jobReadinessScore) {
        const level = jobReadinessScore.overall_score >= 750 ? 'Excellent' : 
                      jobReadinessScore.overall_score >= 500 ? 'Good' : 
                      jobReadinessScore.overall_score >= 300 ? 'Fair' : 'Needs Improvement';
        
        await sendEmail(user.email, 'assessmentComplete', {
          userName: user.full_name,
          score: jobReadinessScore.overall_score,
          maxScore: 1000,
          level: level,
          codingScore: jobReadinessScore.coding_score || 0,
          aptitudeScore: jobReadinessScore.aptitude_score || 0
        });
        console.log(`✓ Assessment completion email sent to ${user.email}`);
      }
    } catch (emailError) {
      console.error('Failed to send assessment email:', emailError);
    }

    return successResponse(res, {
      assessment: updatedAssessment,
      jobReadinessScore,
      message: 'Assessment submitted successfully'
    });
  } catch (error) {
    console.error('Error submitting assessment:', error);
    return errorResponse(res, 'Failed to submit assessment', 500);
  }
};

/**
 * Calculate job readiness score
 */
const calculateJobReadinessScore = async (userId, roleId, assessmentId, results) => {
  try {
    const {
      totalScore,
      correctAnswers,
      basicCorrect,
      intermediateCorrect,
      advancedCorrect,
      totalQuestions
    } = results;

    // Calculate percentage
    const percentage = (correctAnswers / totalQuestions) * 100;

    // Calculate overall score (0-1000 scale)
    // Weighted scoring: basic (30%), intermediate (40%), advanced (30%)
    const basicScore = (basicCorrect / 10) * 100;
    const intermediateScore = (intermediateCorrect / 10) * 100;
    const advancedScore = (advancedCorrect / 10) * 100;

    const overallScore = Math.round(
      (basicScore * 0.3 + intermediateScore * 0.4 + advancedScore * 0.3) * 10
    );

    // Calculate category scores (for now, based on assessment performance)
    const codingScore = Math.round(overallScore * 0.85); // 85% weight to assessment
    const aptitudeScore = Math.round(basicScore * 7.5); // Basic questions weighted
    const interviewScore = Math.round(intermediateScore * 7); // Intermediate weighted
    const resumeScore = 0; // To be calculated separately
    const projectScore = 0; // To be calculated separately

    // Identify skill gaps and strengths
    const skillGaps = [];
    const strengths = [];

    if (basicCorrect < 7) skillGaps.push('fundamental_concepts');
    else if (basicCorrect >= 9) strengths.push('strong_fundamentals');

    if (intermediateCorrect < 6) skillGaps.push('intermediate_skills');
    else if (intermediateCorrect >= 8) strengths.push('solid_intermediate_knowledge');

    if (advancedCorrect < 5) skillGaps.push('advanced_concepts');
    else if (advancedCorrect >= 7) strengths.push('advanced_expertise');

    // Generate recommendations
    const recommendations = [];
    if (basicCorrect < 7) {
      recommendations.push({
        type: 'learning',
        priority: 'high',
        message: 'Focus on fundamental concepts and basics'
      });
    }
    if (intermediateCorrect < 6) {
      recommendations.push({
        type: 'practice',
        priority: 'high',
        message: 'Practice intermediate level problems'
      });
    }
    if (advancedCorrect < 5) {
      recommendations.push({
        type: 'advanced_learning',
        priority: 'medium',
        message: 'Study advanced topics and complex scenarios'
      });
    }

    // Unset previous current scores
    await supabaseAdmin
      .from('job_readiness_scores')
      .update({ is_current: false })
      .eq('user_id', userId)
      .eq('role_id', roleId);

    // Insert new score
    const { data: scoreData, error } = await supabaseAdmin
      .from('job_readiness_scores')
      .insert({
        user_id: userId,
        role_id: roleId,
        assessment_id: assessmentId,
        overall_score: overallScore,
        overall_percentage: percentage.toFixed(2),
        coding_score: codingScore,
        aptitude_score: aptitudeScore,
        interview_score: interviewScore,
        resume_score: resumeScore,
        project_score: projectScore,
        skill_gaps: JSON.stringify(skillGaps),
        strengths: JSON.stringify(strengths),
        recommendations: JSON.stringify(recommendations),
        is_current: true
      })
      .select()
      .single();

    if (error) throw error;

    return scoreData;
  } catch (error) {
    console.error('Error calculating job readiness score:', error);
    throw error;
  }
};

/**
 * Get user's job readiness score
 */
const getJobReadinessScore = async (req, res) => {
  try {
    const userId = req.user.id;
    const { roleId } = req.params;

    let query = supabaseAdmin
      .from('job_readiness_scores')
      .select(`
        *,
        job_roles (
          id,
          role_name,
          role_category
        )
      `)
      .eq('user_id', userId)
      .eq('is_current', true);

    if (roleId) {
      query = query.eq('role_id', parseInt(roleId));
    }

    const { data: scores, error } = await query;

    if (error) throw error;

    return successResponse(res, {
      scores: scores || [],
      hasScore: scores && scores.length > 0
    });
  } catch (error) {
    console.error('Error fetching job readiness score:', error);
    return errorResponse(res, 'Failed to fetch job readiness score', 500);
  }
};

/**
 * Get user's assessment history
 */
const getAssessmentHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: assessments, error } = await supabaseAdmin
      .from('user_assessments')
      .select(`
        *,
        job_roles (
          id,
          role_name,
          role_category
        )
      `)
      .eq('user_id', userId)
      .order('started_at', { ascending: false });

    if (error) throw error;

    return successResponse(res, { assessments: assessments || [] });
  } catch (error) {
    console.error('Error fetching assessment history:', error);
    return errorResponse(res, 'Failed to fetch assessment history', 500);
  }
};

module.exports = {
  getAssessmentQuestions,
  startAssessment,
  submitAssessment,
  getJobReadinessScore,
  getAssessmentHistory
};
