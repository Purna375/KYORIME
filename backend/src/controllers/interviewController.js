const { supabase } = require('../config/supabase');
const { processResume } = require('../services/resumeParser');
const { generateQuestions } = require('../services/questionGenerator');
const { generateInterviewAnalytics, generateInterviewReport } = require('../services/interviewEvaluator');
const { sendEmail } = require('../../services/emailService');

/**
 * Upload and parse resume
 */
async function uploadResume(req, res) {
  try {
    const { userId } = req.user; // From auth middleware
    const file = req.file;

    console.log('[Upload Resume] Request from user:', userId);
    console.log('[Upload Resume] File:', file ? {
      name: file.originalname,
      size: file.size,
      mime: file.mimetype
    } : 'NO FILE');

    if (!file) {
      return res.status(400).json({ 
        success: false,
        message: 'No file uploaded' 
      });
    }

    if (!file.buffer) {
      return res.status(400).json({ 
        success: false,
        message: 'File buffer is empty' 
      });
    }

    // Process resume
    console.log('[Upload Resume] Processing resume...');
    const resumeData = await processResume(file.buffer, file.originalname);
    console.log('[Upload Resume] Resume processed successfully');

    // Check for duplicate
    const { data: existing } = await supabase
      .from('user_resumes')
      .select('id')
      .eq('user_id', userId)
      .eq('file_hash', resumeData.fileHash)
      .single();

    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Resume already exists',
        data: {
          resumeId: existing.id,
          isDuplicate: true
        }
      });
    }

    // Save to database
    const { data: resume, error } = await supabase
      .from('user_resumes')
      .insert({
        user_id: userId,
        resume_name: resumeData.resumeName,
        resume_text: resumeData.resumeText,
        parsed_data: resumeData.parsedData,
        file_hash: resumeData.fileHash,
      })
      .select()
      .single();

    if (error) {
      console.error('[Upload Resume] Database error:', error);
      throw error;
    }

    console.log('[Upload Resume] Resume saved to database:', resume.id);

    res.status(201).json({
      success: true,
      message: 'Resume uploaded successfully',
      data: {
        resumeId: resume.id,
        parsedData: resume.parsed_data
      }
    });
  } catch (error) {
    console.error('[Upload Resume] Error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to upload resume',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * Get user's resumes
 */
async function getUserResumes(req, res) {
  try {
    const { userId } = req.params;

    const { data: resumes, error } = await supabase
      .from('user_resumes')
      .select('id, resume_name, parsed_data, created_at, is_active')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Add interview count for each resume
    const resumesWithCount = await Promise.all(
      resumes.map(async (resume) => {
        const { count } = await supabase
          .from('interviews')
          .select('*', { count: 'exact', head: true })
          .eq('resume_id', resume.id);

        return {
          ...resume,
          interviewCount: count || 0,
          skills: resume.parsed_data?.skills?.technical || [],
        };
      })
    );

    res.json({ resumes: resumesWithCount });
  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({ error: 'Failed to fetch resumes' });
  }
}

/**
 * Create new interview
 */
async function createInterview(req, res) {
  try {
    const { userId } = req.user;
    const { resumeId, role, experienceLevel, company } = req.body;

    console.log('[Create Interview] Request body:', req.body);
    console.log('[Create Interview] User:', userId);

    // Validate inputs
    if (!resumeId || !role || experienceLevel === undefined) {
      console.log('[Create Interview] Validation failed');
      return res.status(400).json({ 
        success: false,
        message: 'Missing required fields: resumeId, role, experienceLevel' 
      });
    }

    // Fetch resume
    const { data: resume, error: resumeError } = await supabase
      .from('user_resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('user_id', userId) // Ensure user owns this resume
      .single();

    if (resumeError || !resume) {
      console.log('[Create Interview] Resume fetch error:', resumeError);
      return res.status(404).json({ 
        success: false,
        message: 'Resume not found or access denied' 
      });
    }

    console.log('[Create Interview] Resume found:', resume.id);

    // Create interview
    const { data: interview, error: interviewError } = await supabase
      .from('interviews')
      .insert({
        user_id: userId,
        resume_id: resumeId,
        role,
        experience_level: experienceLevel,
        target_company: company || 'Not specified',
        status: 'pending',
      })
      .select()
      .single();

    if (interviewError) {
      console.log('[Create Interview] Database error:', interviewError);
      throw interviewError;
    }

    console.log('[Create Interview] Interview created:', interview.id);

    // Generate questions
    const questions = await generateQuestions(
      resume.parsed_data,
      role,
      experienceLevel,
      company,
      10
    );

    console.log('[Create Interview] Questions generated:', questions.length);

    // Save questions
    const questionsToInsert = questions.map((q) => ({
      interview_id: interview.id,
      question_number: q.questionNumber,
      question_text: q.questionText,
      category: q.category,
      difficulty: q.difficulty,
      expected_keywords: q.expectedKeywords || [],
    }));

    const { error: questionsError } = await supabase
      .from('interview_questions')
      .insert(questionsToInsert);

    if (questionsError) {
      console.log('[Create Interview] Questions save error:', questionsError);
      throw questionsError;
    }

    console.log('[Create Interview] Success');

    res.status(201).json({
      success: true,
      message: 'Interview created successfully',
      data: {
        interviewId: interview.id,
        questions: questions,
      }
    });
  } catch (error) {
    console.error('[Create Interview] Error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Failed to create interview' 
    });
  }
}

/**
 * Get interview details
 */
async function getInterview(req, res) {
  try {
    const { interviewId } = req.params;
    const { userId } = req.user; // From auth middleware

    const { data: interview, error } = await supabase
      .from('interviews')
      .select(`
        *,
        user_resumes(id, resume_name, parsed_data),
        interview_questions(*),
        interview_responses(*),
        interview_analytics(*),
        interview_transcripts(*)
      `)
      .eq('id', interviewId)
      .eq('user_id', userId) // Verify ownership
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ 
          success: false,
          message: 'Interview not found or access denied' 
        });
      }
      throw error;
    }
    
    // If interview is completed, fetch the final report data
    if (interview.status === 'completed') {
      // Calculate scores from responses
      const responses = interview.interview_responses || [];
      const totalScore = responses.reduce((sum, r) => sum + (r.evaluation_score || 0), 0);
      const avgScore = responses.length > 0 ? Math.round(totalScore / responses.length) : 0;
      
      // Calculate breakdown scores from evaluation_feedback JSONB
      let communicationScoreSum = 0;
      let technicalScoreSum = 0;
      let confidenceScoreSum = 0;
      let allKeyHighlights = [];
      let allRecommendations = [];
      let reportSummary = 'Interview completed successfully!';
      
      responses.forEach((r) => {
        // Parse evaluation_feedback if it's a string
        let feedback = r.evaluation_feedback;
        if (typeof feedback === 'string') {
          try {
            feedback = JSON.parse(feedback);
          } catch (e) {
            console.log('Could not parse evaluation_feedback:', e);
            feedback = {};
          }
        }
        
        // Extract breakdown scores - try multiple field names for compatibility
        const breakdown = feedback?.breakdown || {};
        communicationScoreSum += breakdown.communication || breakdown.clarity || avgScore;
        technicalScoreSum += breakdown.technicalAccuracy || breakdown.technical || breakdown.depth || avgScore;
        confidenceScoreSum += breakdown.confidence || breakdown.relevance || avgScore;
        
        // Collect highlights and recommendations
        if (feedback?.keyHighlights) {
          allKeyHighlights.push(...(Array.isArray(feedback.keyHighlights) ? feedback.keyHighlights : [feedback.keyHighlights]));
        }
        if (feedback?.recommendations) {
          allRecommendations.push(...(Array.isArray(feedback.recommendations) ? feedback.recommendations : [feedback.recommendations]));
        }
        if (feedback?.summary) {
          reportSummary = feedback.summary;
        }
      });
      
      const communicationScore = responses.length > 0 ? Math.round(communicationScoreSum / responses.length) : 0;
      const technicalScore = responses.length > 0 ? Math.round(technicalScoreSum / responses.length) : 0;
      const confidenceScore = responses.length > 0 ? Math.round(confidenceScoreSum / responses.length) : 0;
      
      // Check if analytics table has saved scores (from WebSocket completion)
      const analytics = interview.interview_analytics?.[0];
      const finalCommunicationScore = analytics?.communication_score || communicationScore;
      const finalTechnicalScore = analytics?.technical_score || technicalScore;
      const finalConfidenceScore = analytics?.confidence_score || confidenceScore;
      
      // Build report with collected data, preferring analytics table if available
      const report = {
        keyHighlights: analytics?.strengths || (allKeyHighlights.length > 0 ? allKeyHighlights.slice(0, 5) : ['Completed the interview']),
        recommendations: analytics?.improvements || (allRecommendations.length > 0 ? allRecommendations.slice(0, 5) : ['Keep practicing']),
        summary: reportSummary
      };
      
      const duration = interview.duration || 0;
      
      // Format data for frontend InterviewResults component
      const formattedData = {
        interviewId: interview.id,
        duration,
        totalQuestions: interview.interview_questions?.length || 0,
        questionsAnswered: responses.length,
        overallScore: avgScore,
        communicationScore: finalCommunicationScore,
        technicalScore: finalTechnicalScore,
        confidenceScore: finalConfidenceScore,
        report,
        responses
      };
      
      return res.json({ 
        success: true,
        data: formattedData 
      });
    }

    // For non-completed interviews, return basic data
    res.json({ 
      success: true,
      data: interview 
    });
  } catch (error) {
    console.error('Get interview error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch interview' 
    });
  }
}

/**
 * Get interview results
 */
async function getInterviewResults(req, res) {
  try {
    const { interviewId } = req.params;

    // Fetch interview with all related data
    const { data: interview, error } = await supabase
      .from('interviews')
      .select(`
        *,
        interview_questions(*),
        interview_responses(*),
        interview_analytics(*)
      `)
      .eq('id', interviewId)
      .single();

    if (error) throw error;

    // If analytics don't exist, generate them
    let analytics = interview.interview_analytics[0];

    if (!analytics && interview.status === 'completed') {
      const analyticsData = await generateInterviewAnalytics(
        interview.interview_responses,
        interview.interview_questions
      );

      const { data: newAnalytics, error: analyticsError } = await supabase
        .from('interview_analytics')
        .insert({
          interview_id: interviewId,
          ...analyticsData,
        })
        .select()
        .single();

      if (!analyticsError) {
        analytics = newAnalytics;

        // Update overall score in interview
        await supabase
          .from('interviews')
          .update({ overall_score: analyticsData.overallScore })
          .eq('id', interviewId);
        
        // Send interview completion email
        try {
          const { data: user } = await supabase
            .from('users')
            .select('email, full_name')
            .eq('id', interview.user_id)
            .single();
          
          if (user) {
            const duration = Math.floor((new Date(interview.completed_at) - new Date(interview.started_at)) / 1000 / 60);
            
            await sendEmail(user.email, 'interviewComplete', {
              userName: user.full_name,
              role: interview.role,
              duration: duration || 0,
              questionsAnswered: interview.interview_responses?.length || 0,
              overallScore: Math.round(analyticsData.overallScore),
              communicationScore: Math.round(analytics.communication_score || 0),
              technicalScore: Math.round(analytics.technical_score || 0),
              confidenceScore: Math.round(analytics.confidence_score || 0)
            });
            console.log(`✓ Interview completion email sent to ${user.email}`);
          }
        } catch (emailError) {
          console.error('Failed to send interview completion email:', emailError);
        }
      }
    }

    // Generate report
    const report = await generateInterviewReport(
      interview,
      interview.interview_questions,
      interview.interview_responses,
      analytics
    );

    res.json({
      interview: {
        id: interview.id,
        role: interview.role,
        duration: interview.duration,
        completedAt: interview.completed_at,
      },
      overallScore: analytics?.overall_score || interview.overall_score,
      breakdown: {
        communication: analytics?.communication_score,
        technical: analytics?.technical_score,
        confidence: analytics?.confidence_score,
      },
      strengths: analytics?.strengths || [],
      improvements: analytics?.improvements || [],
      responses: interview.interview_responses.map((r, i) => ({
        question: interview.interview_questions[i]?.question_text,
        answer: r.response_text,
        score: r.evaluation_score,
        feedback: r.evaluation_feedback,
      })),
      report,
    });
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({ error: 'Failed to fetch results' });
  }
}

/**
 * Get user's interview history
 */
async function getUserInterviews(req, res) {
  try {
    const { userId } = req.user; // From auth middleware

    const { data: interviews, error } = await supabase
      .from('interviews')
      .select(`
        id,
        role,
        experience_level,
        target_company,
        status,
        duration,
        overall_score,
        created_at,
        completed_at
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Format interviews for frontend
    const formattedInterviews = interviews.map(interview => ({
      id: interview.id,
      title: `${interview.role}${interview.target_company ? ` - ${interview.target_company}` : ''}`,
      role: interview.role,
      company: interview.target_company,
      date: new Date(interview.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      time: new Date(interview.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      duration: interview.duration ? `${Math.floor(interview.duration / 60)} min` : 'N/A',
      score: interview.overall_score || 0,
      status: interview.status,
      completedAt: interview.completed_at
    }));

    res.json({ 
      success: true,
      data: formattedInterviews 
    });
  } catch (error) {
    console.error('Get user interviews error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch interviews' 
    });
  }
}

/**
 * Retake interview with same resume
 */
async function retakeInterview(req, res) {
  try {
    const { interviewId } = req.params;
    const { userId } = req.user;

    // Get original interview
    const { data: originalInterview, error } = await supabase
      .from('interviews')
      .select('resume_id, role, experience_level, target_company')
      .eq('id', interviewId)
      .single();

    if (error) throw error;

    // Create new interview with same resume
    req.body = {
      resumeId: originalInterview.resume_id,
      role: originalInterview.role,
      experienceLevel: originalInterview.experience_level,
      targetCompany: originalInterview.target_company,
    };

    // Reuse createInterview function
    await createInterview(req, res);
  } catch (error) {
    console.error('Retake interview error:', error);
    res.status(500).json({ error: 'Failed to retake interview' });
  }
}

/**
 * Delete interview
 */
async function deleteInterview(req, res) {
  try {
    const { interviewId } = req.params;

    const { error } = await supabase
      .from('interviews')
      .delete()
      .eq('id', interviewId);

    if (error) throw error;

    res.json({ message: 'Interview deleted successfully' });
  } catch (error) {
    console.error('Delete interview error:', error);
    res.status(500).json({ error: 'Failed to delete interview' });
  }
}

module.exports = {
  uploadResume,
  getUserResumes,
  createInterview,
  getInterview,
  getInterviewResults,
  getUserInterviews,
  retakeInterview,
  deleteInterview,
};
