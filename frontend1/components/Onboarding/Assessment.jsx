"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconClock, IconArrowLeft, IconArrowRight, IconCheck, IconLoader, IconAlertCircle, IconTrophy } from '@tabler/icons-react';

import Editor from '@monaco-editor/react';

export default function Assessment({ roleName, onComplete, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [assessmentId, setAssessmentId] = useState(null);
  const [timeLeft, setTimeLeft] = useState(1800); // 30 minutes in seconds
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const timerRef = useRef(null);

  useEffect(() => {
    if (roleName) {
      initializeAssessment();
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [roleName]);

  useEffect(() => {
    if (questions.length > 0 && !isSubmitting) {
      // Start timer
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [questions, isSubmitting]);

  const initializeAssessment = async () => {
    try {
      setIsLoading(true);

      // Start assessment
      const startResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/assessment/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
        },
        body: JSON.stringify({
          role_name: roleName,
          assessment_type: 'initial'
        })
      });

      if (!startResponse.ok) {
        throw new Error('Failed to start assessment');
      }

      const startData = await startResponse.json();
      setAssessmentId(startData.data.assessment.id);

      // Fetch questions
      const questionsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/assessment/questions?role=${encodeURIComponent(roleName)}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
          }
        }
      );

      if (!questionsResponse.ok) {
        throw new Error('Failed to fetch questions');
      }

      const questionsData = await questionsResponse.json();
      setQuestions(questionsData.data.questions || []);
      setQuestionStartTime(Date.now());
    } catch (error) {
      console.error('Error initializing assessment:', error);
      setError('Failed to load assessment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (e) {
      // ignore
    }
  };

  const handleAnswerSelect = (questionId, answer, questionPayload) => {
    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        question_id: questionId,
        user_answer: answer ?? null,
        code: null,
        question: questionPayload,
        time_taken: timeTaken
      }
    }));
  };

  const handleCodeAnswer = (questionId, code, questionPayload) => {
    const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        question_id: questionId,
        user_answer: null,
        code,
        question: questionPayload,
        time_taken: timeTaken
      }
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setQuestionStartTime(Date.now());
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setQuestionStartTime(Date.now());
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    setError('');

    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    try {
      const answersArray = Object.values(answers);
      const totalTimeTaken = 1800 - timeLeft; // Total time taken in seconds

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/assessment/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
        },
        body: JSON.stringify({
          assessment_id: assessmentId,
          answers: answersArray,
          time_taken: totalTimeTaken
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit assessment');
      }

      const data = await response.json();
      setResults(data.data);
      setShowResults(true);

      // Auto-complete after showing results for a moment
      setTimeout(() => {
        onComplete(data.data);
      }, 3000);
    } catch (error) {
      console.error('Error submitting assessment:', error);
      setError('Failed to submit assessment. Please try again.');
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return ((Object.keys(answers).length / questions.length) * 100).toFixed(0);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto bg-neutral-800/50 backdrop-blur-lg rounded-2xl p-8 border border-neutral-700">
        <div className="flex flex-col items-center justify-center py-12">
          <IconLoader className="w-12 h-12 text-purple-500 animate-spin mb-4" />
          <p className="text-neutral-400">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (showResults) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-4xl mx-auto"
      >
        <div className="bg-gradient-to-br from-purple-900/50 to-pink-900/50 backdrop-blur-lg rounded-2xl p-8 border border-purple-500">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <IconTrophy className="w-12 h-12 text-white" />
            </motion.div>
            
            <h2 className="text-3xl font-bold text-white mb-4">Assessment Complete!</h2>
            <p className="text-neutral-300 mb-8">
              Your job readiness score is being calculated...
            </p>

            {results?.jobReadinessScore && (
              <div className="bg-neutral-900/50 rounded-lg p-6 mb-6">
                <div className="text-6xl font-bold text-purple-400 mb-2">
                  {results.jobReadinessScore.overall_score}
                </div>
                <div className="text-neutral-400">out of 1000</div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-neutral-900/50 rounded-lg p-4">
                <div className="text-sm text-neutral-400 mb-1">Correct Answers</div>
                <div className="text-2xl font-bold text-green-400">
                  {results?.assessment?.correct_answers || 0}/{questions.length}
                </div>
              </div>
              <div className="bg-neutral-900/50 rounded-lg p-4">
                <div className="text-sm text-neutral-400 mb-1">Time Taken</div>
                <div className="text-2xl font-bold text-blue-400">
                  {formatTime(results?.assessment?.time_taken || 0)}
                </div>
              </div>
              <div className="bg-neutral-900/50 rounded-lg p-4">
                <div className="text-sm text-neutral-400 mb-1">Accuracy</div>
                <div className="text-2xl font-bold text-yellow-400">
                  {Math.round((results?.assessment?.correct_answers / questions.length) * 100)}%
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-neutral-400">
              <IconLoader className="w-5 h-5 animate-spin" />
              Redirecting to dashboard...
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-4xl mx-auto bg-neutral-800/50 backdrop-blur-lg rounded-2xl p-8 border border-neutral-700">
        <div className="text-center py-12">
          <IconAlertCircle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Questions Available</h3>
          <p className="text-neutral-400 mb-6">
            Assessment questions are not available for this role yet.
          </p>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-neutral-700 text-white rounded-lg hover:bg-neutral-600 transition-all"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion?.id];
  const basicCount = questions.filter(q => q.difficulty_level === 'basic').length;
  const intermediateCount = questions.filter(q => q.difficulty_level === 'intermediate').length;
  const advancedCount = questions.filter(q => q.difficulty_level === 'advanced').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div className="bg-neutral-800/50 backdrop-blur-lg rounded-2xl p-8 border border-neutral-700">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-6 border-b border-neutral-700">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Job Readiness Assessment</h2>
            <p className="text-sm text-neutral-400">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              timeLeft < 300 ? 'bg-red-500/20 text-red-400' : 'bg-neutral-900 text-neutral-300'
            }`}>
              <IconClock className="w-5 h-5" />
              <span className="font-mono font-semibold">{formatTime(timeLeft)}</span>
            </div>
            <button
              onClick={toggleFullscreen}
              className={`px-3 py-2 rounded-lg text-sm border ${isFullscreen ? 'border-green-500 text-green-400' : 'border-neutral-700 text-neutral-300'} bg-neutral-900 hover:border-neutral-600`}
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            </button>
          </div>
        </div>

        {/* Sections Summary */}
        <div className="flex items-center gap-3 mb-6">
          <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-green-500/20 text-green-400">Easy: {basicCount}</span>
          <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-yellow-500/20 text-yellow-400">Intermediate: {intermediateCount}</span>
          <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-red-500/20 text-red-400">Advanced: {advancedCount}</span>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm text-neutral-400 mb-2">
            <span>Progress</span>
            <span>{getProgressPercentage()}% Complete</span>
          </div>
          <div className="h-2 bg-neutral-900 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getProgressPercentage()}%` }}
              className="h-full bg-gradient-to-r from-purple-600 to-pink-600"
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500 rounded-lg flex items-start gap-3">
            <IconAlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestionIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mb-6">
              <div className="flex items-start gap-3 mb-4">
                <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  currentQuestion.difficulty_level === 'basic'
                    ? 'bg-green-500/20 text-green-400'
                    : currentQuestion.difficulty_level === 'intermediate'
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  {currentQuestion.difficulty_level}
                </span>
                <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-xs font-semibold">
                  {currentQuestion.skill_tested}
                </span>
              </div>
              
              {currentQuestion.question_type === 'mcq' ? (
                <>
                  <h3 className="text-xl font-semibold text-white mb-6">
                    {currentQuestion.question_text}
                  </h3>
                  <div className="space-y-3">
                    {currentQuestion.options?.map((option, index) => {
                      const optionKey = option.text || option;
                      const isSelected = currentAnswer?.user_answer === optionKey;
                      return (
                        <button
                          key={index}
                          onClick={() => handleAnswerSelect(currentQuestion.id, optionKey, currentQuestion)}
                          className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                            isSelected
                              ? 'border-purple-500 bg-purple-500/10'
                              : 'border-neutral-700 bg-neutral-900 hover:border-neutral-600'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              isSelected
                                ? 'border-purple-500 bg-purple-500'
                                : 'border-neutral-600'
                            }`}>
                              {isSelected && <IconCheck className="w-3 h-3 text-white" />}
                            </div>
                            <span className="text-white">{optionKey}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-xl font-semibold text-white mb-4">
                    {currentQuestion.problem_text}
                  </h3>
                  <div className="mb-2 text-sm text-neutral-400">Language: {currentQuestion.language}</div>
                  <div className="rounded-lg overflow-hidden border border-neutral-700 mb-4">
                    <Editor
                      height="300px"
                      defaultLanguage={currentQuestion.language || 'javascript'}
                      defaultValue={currentQuestion.starter_code || '// write function solve(...)'}
                      theme="vs-dark"
                      onChange={(value) => handleCodeAnswer(currentQuestion.id, value, currentQuestion)}
                      options={{ fontSize: 14, minimap: { enabled: false } }}
                    />
                  </div>
                  {currentQuestion.test_cases?.length > 0 && (
                    <div className="bg-neutral-900 rounded-lg p-4 border border-neutral-700">
                      <div className="text-sm text-neutral-400 mb-2">Test Cases</div>
                      <ul className="space-y-2 text-neutral-300 text-sm">
                        {currentQuestion.test_cases.map((tc, idx) => (
                          <li key={idx} className="flex items-center justify-between">
                            <span className="font-mono">Input: {JSON.stringify(tc.input)}</span>
                            <span className="font-mono">Expected: {JSON.stringify(tc.expected)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-neutral-700">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="px-6 py-3 bg-neutral-700 text-white rounded-lg font-semibold hover:bg-neutral-600 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <IconArrowLeft className="w-5 h-5" />
            Previous
          </button>

          <div className="flex items-center gap-2">
            {questions.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentQuestionIndex(index);
                  setQuestionStartTime(Date.now());
                }}
                className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all ${
                  index === currentQuestionIndex
                    ? 'bg-purple-500 text-white'
                    : answers[questions[index]?.id]
                    ? 'bg-green-500/20 text-green-400 border border-green-500'
                    : 'bg-neutral-900 text-neutral-400 border border-neutral-700'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {currentQuestionIndex === questions.length - 1 ? (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || Object.keys(answers).length !== questions.length}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <IconLoader className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Assessment
                  <IconCheck className="w-5 h-5" />
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-all flex items-center gap-2"
            >
              Next
              <IconArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
