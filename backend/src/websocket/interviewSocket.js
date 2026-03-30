const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { transcribeAudio, analyzeSpeech } = require('../services/speechToText');
const { textToSpeech } = require('../services/textToSpeech');
const { evaluateResponse, generateInterviewReport } = require('../services/interviewEvaluator');
const { supabase } = require('../config/supabase');

let io;

// Store active interview sessions - use interviewId as key for persistence across reconnections
const activeSessions = new Map();
// Map socket.id to interviewId for quick lookups
const socketToInterview = new Map();

/**
 * Initialize Socket.io server
 */
function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'https://kyorime-app.vercel.app',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    maxHttpBufferSize: 1e7, // 10MB for audio chunks
  });

  // Authentication middleware
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        console.log('No token provided');
        return next(new Error('Authentication token required'));
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      
      console.log(`User authenticated: ${socket.userId}`);
      next();
    } catch (error) {
      console.error('Authentication error:', error.message);
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id} (User: ${socket.userId})`);

    // Interview session handlers
    socket.on('interview:start', (data) => {
      console.log('[WebSocket] Received interview:start event', data);
      handleInterviewStart(socket, data);
    });
    socket.on('interview:ready', (data) => {
      console.log('[WebSocket] Received interview:ready event', data);
      handleInterviewReady(socket, data);
    });
    socket.on('audio:chunk', (data) => {
      console.log('[WebSocket] Received audio:chunk event');
      handleAudioChunk(socket, data);
    });
    socket.on('audio:stop', (data) => {
      console.log('[WebSocket] Received audio:stop event', data);
      handleAudioStop(socket, data);
    });
    socket.on('response:complete', (data) => {
      console.log('[WebSocket] Received response:complete event', data);
      handleResponseComplete(socket, data);
    });
    socket.on('interview:end', (data) => {
      console.log('[WebSocket] Received interview:end event', data);
      handleInterviewEnd(socket, data);
    });
    socket.on('interview:abort', (data) => {
      console.log('[WebSocket] Received interview:abort event', data);
      handleInterviewAbort(socket, data);
    });
    socket.on('disconnect', () => {
      console.log('[WebSocket] Client disconnected:', socket.id);
      handleDisconnect(socket);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
      socket.emit('error', { message: 'Connection error occurred' });
    });
  });

  return io;
}

/**
 * Start interview session
 */
async function handleInterviewStart(socket, data) {
  const { interviewId } = data;

  try {
    console.log(`Starting interview: ${interviewId} for user: ${socket.userId}`);

    // Fetch interview data with questions
    const { data: interview, error: interviewError } = await supabase
      .from('interviews')
      .select('*, user_resumes(*)')
      .eq('id', interviewId)
      .eq('user_id', socket.userId) // Verify ownership
      .single();

    if (interviewError || !interview) {
      console.error('Interview not found:', interviewError);
      return socket.emit('error', { 
        message: 'Interview not found or access denied',
        code: 'INTERVIEW_NOT_FOUND' 
      });
    }

    // Check if interview has questions already
    const { data: existingQuestions, error: questionsError } = await supabase
      .from('interview_questions')
      .select('*')
      .eq('interview_id', interviewId)
      .order('question_number');

    let questions = existingQuestions;

    // If no questions exist, generate them
    if (!questions || questions.length === 0) {
      const { generateQuestions } = require('../services/questionGenerator');
      
      const generatedQuestions = await generateQuestions(
        interview.user_resumes?.parsed_data,
        interview.role,
        interview.experience_level
      );

      // Save questions to database
      const questionsToInsert = generatedQuestions.map((q, index) => ({
        interview_id: interviewId,
        question_number: index + 1,
        question_text: q.text,
        category: q.type,
        difficulty: q.difficulty,
        expected_keywords: q.expectedKeywords || []
      }));

      const { data: insertedQuestions, error: insertError } = await supabase
        .from('interview_questions')
        .insert(questionsToInsert)
        .select();

      if (insertError) {
        console.error('Failed to save questions:', insertError);
        return socket.emit('error', { 
          message: 'Failed to generate questions',
          code: 'QUESTION_GENERATION_ERROR'
        });
      }

      questions = insertedQuestions;
    }

    // Initialize or restore session
    const existingSession = activeSessions.get(interviewId);
    
    if (existingSession) {
      console.log('[Interview] Restoring existing session for interview:', interviewId);
      // Update socket reference for reconnected client
      existingSession.socketId = socket.id;
      activeSessions.set(interviewId, existingSession);
    } else {
      console.log('[Interview] Creating new session for interview:', interviewId);
      activeSessions.set(interviewId, {
        interviewId,
        userId: socket.userId,
        socketId: socket.id,
        currentQuestionIndex: 0,
        questions,
        audioChunks: [],
        startTime: Date.now(),
      });
    }
    
    // Map socket to interview for quick lookups
    socketToInterview.set(socket.id, interviewId);

    // Update interview status
    await supabase
      .from('interviews')
      .update({ 
        status: 'in_progress',
        started_at: new Date().toISOString(),
        total_questions: questions.length
      })
      .eq('id', interviewId);

    // Send first question
    const firstQuestion = questions[0];
    console.log('[WebSocket] Emitting interview:ready with question:', firstQuestion.question_text.substring(0, 50));
    socket.emit('interview:ready', {
      interviewId,
      question: {
        id: firstQuestion.id,
        text: firstQuestion.question_text,
        type: firstQuestion.category,
        number: 1
      },
      totalQuestions: questions.length
    });

    // Generate and send TTS audio for first question
    // TODO: Re-enable when TTS service is properly configured
    // Temporarily disabled due to Bark model unavailability
    try {
      console.log('[TTS] Skipping TTS generation - service temporarily disabled');
      // const audioBuffer = await textToSpeech(firstQuestion.question_text);
      // const base64Audio = audioBuffer.toString('base64');
      // 
      // socket.emit('question:audio', {
      //   audioChunk: base64Audio
      // });
      // socket.emit('question:audio:complete');
    } catch (ttsError) {
      console.error('TTS error:', ttsError);
      // Continue anyway - user can still read the question
    }

    console.log(`Interview started successfully: ${interviewId}`);
  } catch (error) {
    console.error('Interview start error:', error);
    socket.emit('error', { 
      message: error.message || 'Failed to start interview',
      code: 'START_ERROR'
    });
  }
}

/**
 * When frontend is ready, send first question audio
 */
async function handleInterviewReady(socket, data) {
  const interviewId = socketToInterview.get(socket.id);
  if (!interviewId) {
    return socket.emit('error', { message: 'No active interview session' });
  }
  
  const session = activeSessions.get(interviewId);
  if (!session) {
    return socket.emit('error', { message: 'Session expired. Please restart the interview.' });
  }

  try {
    const currentQuestion = session.questions[session.currentQuestionIndex];

    // Generate TTS for question
    const audioBuffer = await textToSpeech(currentQuestion.question_text);

    // Send audio in chunks (streaming)
    const chunkSize = 4096;
    for (let i = 0; i < audioBuffer.length; i += chunkSize) {
      const chunk = audioBuffer.slice(i, i + chunkSize);
      const isComplete = i + chunkSize >= audioBuffer.length;

      socket.emit('question:audio', {
        audioChunk: chunk,
        isComplete,
      });

      // Small delay to prevent overwhelming the client
      await new Promise(resolve => setTimeout(resolve, 10));
    }

    // Update session
    session.questionStartTime = Date.now();
    activeSessions.set(interviewId, session);

  } catch (error) {
    console.error('Question audio error:', error);
    socket.emit('error', { message: 'Failed to generate question audio' });
  }
}

/**
 * Receive audio chunks from user
 */
function handleAudioChunk(socket, data) {
  const interviewId = socketToInterview.get(socket.id);
  if (!interviewId) {
    return socket.emit('error', { message: 'No active interview session' });
  }
  
  const session = activeSessions.get(interviewId);
  if (!session) {
    return socket.emit('error', { message: 'Session expired' });
  }

  const { chunk } = data;

  // Store audio chunk
  session.audioChunks.push(Buffer.from(chunk));
  activeSessions.set(interviewId, session);
}

/**
 * User stopped speaking
 */
async function handleAudioStop(socket, data) {
  console.log('[handleAudioStop] Received audio data');
  
  const interviewId = socketToInterview.get(socket.id);
  if (!interviewId) {
    console.log('[handleAudioStop] No interview mapping found');
    return socket.emit('error', { message: 'No active interview session' });
  }
  
  const session = activeSessions.get(interviewId);
  if (!session) {
    console.log('[handleAudioStop] No active session found');
    return socket.emit('error', { message: 'Session expired. Please restart the interview.' });
  }

  try {
    // Get audio data from request
    const { audioData } = data;
    
    if (!audioData) {
      console.log('[handleAudioStop] No audio data provided');
      return socket.emit('error', { message: 'No audio data provided' });
    }

    console.log('[handleAudioStop] Audio data length:', audioData.length);

    // Convert base64 to buffer
    const audioBuffer = Buffer.from(audioData, 'base64');
    console.log('[handleAudioStop] Audio buffer size:', audioBuffer.length, 'bytes');

    // Transcribe audio using Groq Whisper
    const transcription = await transcribeAudio(audioBuffer);
    
    if (!transcription || !transcription.text) {
      console.log('[handleAudioStop] Transcription failed or empty');
      return socket.emit('error', { message: 'Failed to transcribe audio' });
    }

    const responseText = transcription.text;
    const duration = transcription.duration || 0;

    console.log('[handleAudioStop] Transcription:', responseText);

    // Analyze speech
    const speechAnalysis = analyzeSpeech(responseText, duration);

    // Send transcription to frontend
    socket.emit('transcription:final', {
      text: responseText,
      duration,
      wordCount: speechAnalysis.wordCount,
    });

    // Store in session for later evaluation
    if (!session.responses) {
      session.responses = [];
    }
    session.responses.push({
      questionIndex: session.currentQuestionIndex,
      questionId: session.questions[session.currentQuestionIndex].id,
      questionText: session.questions[session.currentQuestionIndex].question_text,
      text: responseText,
      duration,
      ...speechAnalysis,
    });

    // Clear audio chunks
    session.audioChunks = [];
    
    // Move to next question
    session.currentQuestionIndex++;
    activeSessions.set(interviewId, session);

    console.log('[handleAudioStop] Moving to question', session.currentQuestionIndex + 1, 'of', session.questions.length);

    // Wait a moment before sending next question
    setTimeout(async () => {
      if (session.currentQuestionIndex < session.questions.length) {
        // Send next question
        const nextQuestion = session.questions[session.currentQuestionIndex];
        
        console.log('[handleAudioStop] Sending next question:', nextQuestion.question_text.substring(0, 50));
        
        socket.emit('question:next', {
          question: {
            id: nextQuestion.id,
            text: nextQuestion.question_text,
            type: nextQuestion.category,
            number: session.currentQuestionIndex + 1
          },
          questionNumber: session.currentQuestionIndex,
          totalQuestions: session.questions.length,
        });
      } else {
        // All questions answered - auto-generate results
        console.log('[handleAudioStop] All questions answered! Auto-generating results...');
        
        // Automatically trigger interview end and evaluation
        await handleInterviewEnd(socket, { interviewId });
      }
    }, 1000); // 1 second delay

  } catch (error) {
    console.error('Audio transcription error:', error);
    socket.emit('error', { message: 'Failed to transcribe audio' });
  }
}

/**
 * User completed response
 */
async function handleResponseComplete(socket, data) {
  const interviewId = socketToInterview.get(socket.id);
  if (!interviewId) {
    return socket.emit('error', { message: 'No active interview session' });
  }
  
  const session = activeSessions.get(interviewId);
  if (!session || !session.currentResponse) {
    return socket.emit('error', { message: 'No response to evaluate' });
  }

  try {
    const currentQuestion = session.questions[session.currentQuestionIndex];
    const response = session.currentResponse;

    // Evaluate response
    const evaluation = await evaluateResponse(
      currentQuestion.question_text,
      response.text,
      currentQuestion.expected_keywords,
      { role: session.role, experience: session.experience }
    );

    // Save response to database
    const { error: responseError } = await supabase
      .from('interview_responses')
      .insert({
        interview_id: session.interviewId,
        question_id: currentQuestion.id,
        response_text: response.text,
        duration: response.duration,
        word_count: response.wordCount,
        filler_words_count: response.fillerWordsCount,
        evaluation_score: evaluation.score,
        evaluation_feedback: evaluation,
      });

    if (responseError) throw responseError;

    // Send evaluation to frontend
    socket.emit('evaluation:result', {
      score: evaluation.score,
      feedback: evaluation,
    });

    // Move to next question
    session.currentQuestionIndex++;
    session.currentResponse = null;

    if (session.currentQuestionIndex < session.questions.length) {
      // Send next question
      const nextQuestion = session.questions[session.currentQuestionIndex];
      
      socket.emit('question:next', {
        question: nextQuestion,
        questionNumber: session.currentQuestionIndex + 1,
        totalQuestions: session.questions.length,
      });

      // Generate and send TTS for next question
      setTimeout(async () => {
        try {
          const audioBuffer = await textToSpeech(nextQuestion.question_text);
          
          const chunkSize = 4096;
          for (let i = 0; i < audioBuffer.length; i += chunkSize) {
            const chunk = audioBuffer.slice(i, i + chunkSize);
            const isComplete = i + chunkSize >= audioBuffer.length;

            socket.emit('question:audio', {
              audioChunk: chunk,
              isComplete,
            });

            await new Promise(resolve => setTimeout(resolve, 10));
          }
        } catch (error) {
          console.error('Next question audio error:', error);
        }
      }, 2000); // 2 second delay before next question

    } else {
      // Interview complete
      socket.emit('interview:allQuestionsCompleted');
    }

    activeSessions.set(interviewId, session);

  } catch (error) {
    console.error('Response evaluation error:', error);
    socket.emit('error', { message: 'Failed to evaluate response' });
  }
}

/**
 * End interview
 */
async function handleInterviewEnd(socket, data) {
  const { interviewId } = data;
  
  if (!interviewId) {
    const sessionInterviewId = socketToInterview.get(socket.id);
    if (!sessionInterviewId) {
      return socket.emit('error', { message: 'Interview ID required' });
    }
    data = { interviewId: sessionInterviewId };
  }

  try {
    console.log('Interview ended:', data.interviewId);
    const session = activeSessions.get(data.interviewId);
    
    if (!session) {
      return socket.emit('error', { message: 'No active interview session found' });
    }

    console.log('[Interview End] Evaluating all responses...');
    
    // Evaluate all responses
    const evaluations = [];
    for (const response of session.responses || []) {
      console.log(`[Interview End] Evaluating response ${response.questionIndex + 1}`);
      
      const evaluation = await evaluateResponse(
        response.questionText,
        response.text,
        session.questions[response.questionIndex].expected_keywords || [],
        { role: session.role || 'Software Engineer', experience: session.experience || 'Mid-level' }
      );
      
      evaluations.push(evaluation);
      
      // Save response to database
      await supabase
        .from('interview_responses')
        .insert({
          interview_id: data.interviewId,
          question_id: response.questionId,
          question_number: response.questionIndex + 1,
          response_text: response.text,
          duration: response.duration || 0,
          word_count: response.wordCount || 0,
          filler_words_count: response.fillerWordsCount || 0,
          evaluation_score: evaluation.score,
          evaluation_feedback: evaluation,
        });
    }
    
    console.log('[Interview End] All responses evaluated');
    
    // Calculate analytics
    const totalScore = evaluations.reduce((sum, e) => sum + (e.score || 0), 0);
    const avgScore = evaluations.length > 0 ? Math.round(totalScore / evaluations.length) : 0;
    
    // Calculate breakdown scores from evaluation breakdown
    const communicationScore = Math.round(evaluations.reduce((sum, e) => {
      const breakdown = e.breakdown || {};
      return sum + (breakdown.communication || breakdown.clarity || avgScore);
    }, 0) / (evaluations.length || 1));
    
    const technicalScore = Math.round(evaluations.reduce((sum, e) => {
      const breakdown = e.breakdown || {};
      return sum + (breakdown.technicalAccuracy || breakdown.depth || avgScore);
    }, 0) / (evaluations.length || 1));
    
    const confidenceScore = Math.round(evaluations.reduce((sum, e) => {
      const breakdown = e.breakdown || {};
      return sum + (breakdown.relevance || avgScore);
    }, 0) / (evaluations.length || 1));
    
    console.log('[Interview End] Scores - Overall:', avgScore, 'Communication:', communicationScore, 'Technical:', technicalScore, 'Confidence:', confidenceScore);
    
    // Fetch interview data
    const { data: interview } = await supabase
      .from('interviews')
      .select('*')
      .eq('id', data.interviewId)
      .single();
    
    const analytics = {
      overallScore: avgScore,
      communicationScore,
      technicalScore,
      confidenceScore
    };
    
    // Generate AI report
    console.log('[Interview End] Generating AI report...');
    const report = await generateInterviewReport(
      interview,
      session.questions,
      session.responses,
      analytics
    );
    
    const duration = Math.floor((Date.now() - session.startTime) / 1000);
    
    // Save analytics to database
    console.log('[Interview End] Saving analytics to database...');
    const totalWords = session.responses.reduce((sum, r) => sum + (r.wordCount || 0), 0);
    const totalDuration = session.responses.reduce((sum, r) => sum + (r.duration || 0), 0);
    const totalFillerWords = session.responses.reduce((sum, r) => sum + (r.fillerWordsCount || 0), 0);
    const avgResponseTime = session.responses.length > 0 ? Math.round(totalDuration / session.responses.length) : 0;
    const speakingPace = totalDuration > 0 ? Math.round((totalWords / totalDuration) * 60) : 0;
    
    // Collect strengths and improvements from evaluations
    const allStrengths = [];
    const allImprovements = [];
    evaluations.forEach(e => {
      if (e.strengths) allStrengths.push(...e.strengths);
      if (e.weaknesses) allImprovements.push(...e.weaknesses);
      if (e.suggestions) allImprovements.push(...e.suggestions);
    });
    
    await supabase
      .from('interview_analytics')
      .insert({
        interview_id: data.interviewId,
        communication_score: communicationScore,
        technical_score: technicalScore,
        confidence_score: confidenceScore,
        strengths: [...new Set(allStrengths)].slice(0, 10),
        improvements: [...new Set(allImprovements)].slice(0, 10),
        avg_response_time: avgResponseTime,
        total_words: totalWords,
        speaking_pace: speakingPace,
        filler_words_total: totalFillerWords
      });
    
    console.log('[Interview End] Sending results to frontend');
    socket.emit('interview:complete', {
      interviewId: data.interviewId,
      duration,
      totalQuestions: session.questions.length,
      questionsAnswered: session.responses.length,
      overallScore: avgScore,
      communicationScore,
      technicalScore,
      confidenceScore,
      report,
      responses: session.responses
    });
    
    // Update interview status
    await supabase
      .from('interviews')
      .update({ 
        status: 'completed',
        completed_at: new Date().toISOString(),
        overall_score: avgScore,
        duration
      })
      .eq('id', data.interviewId);
    
    // Clean up session
    activeSessions.delete(data.interviewId);
    socketToInterview.delete(socket.id);
    
    console.log('[Interview End] Complete!');
  } catch (error) {
    console.error('Interview end error:', error);
    socket.emit('error', { 
      message: 'Failed to complete interview. Please try again.',
      details: error.message 
    });
  }
}

/**
 * Handle interview abort - user exits before completion
 */
async function handleInterviewAbort(socket, data) {
  const { interviewId } = data;
  
  if (!interviewId) {
    return;
  }

  try {
    console.log('[Interview Abort] User exited interview:', interviewId);
    const session = activeSessions.get(interviewId);
    
    if (session) {
      const duration = Math.floor((Date.now() - session.startTime) / 1000);
      
      // Mark interview as incomplete with 0 score
      await supabase
        .from('interviews')
        .update({ 
          status: 'incomplete',
          completed_at: new Date().toISOString(),
          overall_score: 0,
          duration
        })
        .eq('id', interviewId);
      
      console.log('[Interview Abort] Marked as incomplete with 0 score');
      
      // Clean up session
      activeSessions.delete(interviewId);
      socketToInterview.delete(socket.id);
    }
  } catch (error) {
    console.error('[Interview Abort] Error:', error);
  }
}

/**
 * Handle disconnect
 */
function handleDisconnect(socket) {
  const interviewId = socketToInterview.get(socket.id);
  
  if (interviewId) {
    const session = activeSessions.get(interviewId);
    if (session) {
      console.log(`Client disconnected during interview: ${interviewId}`);
      // Don't delete the session - keep it for reconnection
      // Just update the socket reference
      console.log('Session preserved for potential reconnection');
    }
  }
  
  // Clean up socket mapping
  socketToInterview.delete(socket.id);
}

/**
 * Get active sessions count
 */
function getActiveSessionsCount() {
  return activeSessions.size;
}

module.exports = {
  initializeSocket,
  getActiveSessionsCount,
};
