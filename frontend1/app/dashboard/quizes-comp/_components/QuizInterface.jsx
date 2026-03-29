import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconArrowRight,
  IconX,
  IconArrowLeft,
  IconClock,
  IconFlag,
  IconCheck,
  IconQuestionMark,
  IconAlertTriangle,
} from "@tabler/icons-react";
import QuizPreview from "./QuizPreview";
import useApi from "@/utils/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from 'react-toastify';

// QuizInterface Component
const QuizInterface = ({ quizInfo, questions, onComplete, onClose }) => {
  // States for quiz functionality
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState([]);
  const [timeRemaining, setTimeRemaining] = useState(questions.length * 120); // 2 minutes per question
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [questionDirection, setQuestionDirection] = useState(1);
  const [isDisqualified, setIsDisqualified] = useState(false);
  const [violationReason, setViolationReason] = useState("");
  const strictViolationRef = useRef(false);

  // Get API functions
  const { quizApi, realQuizApi } = useApi();
  const { user } = useAuth();

  // Track fullscreen exits
  const [exitCount, setExitCount] = useState(0);

  const handleSubmitQuiz = async (options = {}) => {
    console.log("handleSubmitQuiz called");
    setIsSubmitting(true);
    setShowConfirmSubmit(false); // Close confirmation modal immediately

    const forceZero = options.forceZero || strictViolationRef.current || isDisqualified;
    const violationMessage = options.violationReason || violationReason;

    try {
      // Prepare answers array for backend
      const answersArray = questions.map((q, index) => ({
        questionId: q.id,
        selectedAnswer: forceZero
          ? null
          : (selectedAnswers[index] !== undefined
            ? q.options[selectedAnswers[index]]
            : null),
      }));

      // Call backend API to submit quiz
      const response = await realQuizApi.submit({
        quizId: quizInfo.quizId,
        answers: answersArray,
        timeTaken: timeSpent,
        exitCount: exitCount,
        disqualified: forceZero,
        violationReason: violationMessage,
        userId: user?.id || 'guest',
      });

      console.log("Backend response:", response);

      if (!response.success) {
        throw new Error('Failed to submit quiz');
      }

      const totalQuestions = response.result.totalQuestions || questions.length;

      // Create the complete result object with backend data
      const completeResultData = {
        quizInfo: {
          ...quizInfo,
          questions: questions,
        },
        results: {
          score: forceZero ? 0 : response.result.score,
          total: totalQuestions,
          timeSpent: response.result.timeTaken,
          answers: selectedAnswers,
          percentage: forceZero ? 0 : response.result.percentage,
          feedback: forceZero
            ? `Score set to 0 due to exam rule violation. ${violationMessage || ''}`.trim()
            : response.result.feedback,
          detailedAnswers: response.result.detailedAnswers,
          disqualified: forceZero,
          violationReason: violationMessage || null,
        },
      };

      // Store result for the results page
      localStorage.setItem("lastQuizResult", JSON.stringify(completeResultData));

      // Trigger completion handler
      if (onComplete) {
        onComplete(completeResultData);
      }

      setIsSubmitting(false);
      console.log("Quiz completed successfully");
    } catch (error) {
      console.error("Error submitting quiz:", error);

      // Keep strict behavior even if API submit fails
      if (forceZero) {
        const fallbackResultData = {
          quizInfo: {
            ...quizInfo,
            questions: questions,
          },
          results: {
            score: 0,
            total: questions.length,
            timeSpent: timeSpent,
            answers: selectedAnswers,
            percentage: 0,
            feedback: `Score set to 0 due to exam rule violation. ${violationMessage || ''}`.trim(),
            detailedAnswers: [],
            disqualified: true,
            violationReason: violationMessage || null,
          },
        };

        localStorage.setItem("lastQuizResult", JSON.stringify(fallbackResultData));
        if (onComplete) {
          onComplete(fallbackResultData);
        }
      } else {
        toast.error("Failed to submit quiz. Please try again.");
      }

      setIsSubmitting(false);
    }
  };

  const triggerStrictViolation = (reason) => {
    if (!quizStarted || isSubmitting || strictViolationRef.current) {
      return;
    }

    strictViolationRef.current = true;
    setIsDisqualified(true);
    setViolationReason(reason);
    setExitCount((prev) => prev + 1);

    toast.error(`Rule violation detected: ${reason}. Score will be 0.`);
    handleSubmitQuiz({ forceZero: true, violationReason: reason });
  };

  // Monitor strict exam rules (fullscreen, tab switches, window focus)
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        triggerStrictViolation('Fullscreen mode was exited');
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        triggerStrictViolation('Tab/window switching was detected');
      }
    };

    const handleWindowBlur = () => {
      triggerStrictViolation('Window focus was lost');
    };

    const handleBeforeUnload = (event) => {
      if (quizStarted && !isSubmitting) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    if (!quizStarted) {
      return;
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [quizStarted, isSubmitting]);

  // Lock body scroll and enable fullscreen when quiz is active
  useEffect(() => {
    // Prevent scrolling on body when quiz is open
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';

    // Request fullscreen mode for true immersive experience
    const enterFullscreen = async () => {
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch (err) {
        console.log('Fullscreen request failed:', err);
      }
    };

    enterFullscreen();

    return () => {
      document.body.style.overflow = '';
      document.body.style.height = '';

      // Exit fullscreen when quiz closes
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => console.log('Exit fullscreen failed:', err));
      }
    };
  }, []);

  // Start timer when quiz starts
  useEffect(() => {
    if (quizStarted) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });

        setTimeSpent((prev) => prev + 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [quizStarted]);

  // Format time for display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Handle answer selection
  const handleSelectAnswer = (questionIndex, answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionIndex]: answerIndex,
    });
  };

  // Toggle flagged question
  const toggleFlagQuestion = (questionIndex) => {
    if (flaggedQuestions.includes(questionIndex)) {
      setFlaggedQuestions(flaggedQuestions.filter((q) => q !== questionIndex));
    } else {
      setFlaggedQuestions([...flaggedQuestions, questionIndex]);
    }
  };

  // Navigate to next question
  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setQuestionDirection(1);
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  // Navigate to previous question
  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setQuestionDirection(-1);
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  // Navigation within the quiz
  const goToQuestion = (index) => {
    setQuestionDirection(index > currentQuestion ? 1 : -1);
    setCurrentQuestion(index);
  };

  // Compute stats
  const answeredCount = Object.keys(selectedAnswers).length;
  const unansweredCount = questions.length - answeredCount;
  const progressPercentage = (answeredCount / questions.length) * 100;

  // Animation variants
  const pageVariants = {
    initial: (direction) => ({
      opacity: 0,
      x: direction > 0 ? 100 : -100,
    }),
    animate: {
      opacity: 1,
      x: 0,
    },
    exit: (direction) => ({
      opacity: 0,
      x: direction > 0 ? -100 : 100,
    }),
  };

  if (!quizStarted) {
    return (

      <QuizPreview
        quizInfo={quizInfo}
        questions={questions}
        onBack={onClose}
        onStartQuiz={() => setQuizStarted(true)}
      />
    );
  }

  // Define onRetry before using it




  return (
    <div className="fixed inset-0 bg-neutral-950 z-[9999] flex flex-col overflow-hidden">
      {/* Enhanced Header with pulsing timer warning */}
      <div className="bg-gradient-to-r from-neutral-800 via-neutral-900 to-neutral-800 p-4 border-b border-cyan-500/30 shadow-md flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center">
            {quizInfo.quizTool?.name || "Quiz"}: {quizInfo.topic}
            <motion.span
              className="ml-3 text-xs uppercase tracking-wider font-bold bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded"
              animate={{
                backgroundColor: [
                  "rgba(6, 182, 212, 0.2)",
                  "rgba(6, 182, 212, 0.4)",
                  "rgba(6, 182, 212, 0.2)",
                ],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {quizInfo.difficulty}
            </motion.span>
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Question {currentQuestion + 1} of {questions.length} • {answeredCount} answered
          </p>
          {isDisqualified && (
            <p className="text-xs text-red-400 mt-1 font-semibold">
              Disqualified: {violationReason || 'Exam rule violation detected'}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Enhanced Timer with warning animation */}
          <motion.div
            className={`flex items-center px-4 py-2 rounded-lg ${timeRemaining < 60
              ? "bg-red-500/20 border border-red-500/50"
              : timeRemaining < 300
                ? "bg-yellow-500/20 border border-yellow-500/50"
                : "bg-cyan-500/20 border border-cyan-500/50"
              }`}
            animate={
              timeRemaining < 60
                ? {
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    "0 0 0 0 rgba(239, 68, 68, 0.4)",
                    "0 0 0 10px rgba(239, 68, 68, 0)",
                    "0 0 0 0 rgba(239, 68, 68, 0)",
                  ],
                }
                : {}
            }
            transition={{ duration: 1, repeat: timeRemaining < 60 ? Infinity : 0 }}
          >
            <IconClock
              size={20}
              className={`mr-2 ${timeRemaining < 60
                ? "text-red-400"
                : timeRemaining < 300
                  ? "text-yellow-400"
                  : "text-cyan-400"
                }`}
            />
            <span
              className={`font-mono font-bold ${timeRemaining < 60
                ? "text-red-400"
                : timeRemaining < 300
                  ? "text-yellow-400"
                  : "text-cyan-400"
                }`}
            >
              {formatTime(timeRemaining)}
            </span>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowConfirmSubmit(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-cyan-500/50"
          >
            Submit Quiz
          </motion.button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Enhanced Navigation sidebar */}
        <div className="w-72 border-r border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="text-white font-semibold text-lg mb-2 flex items-center">
              <span className="mr-2">📍</span> Question Navigator
            </h3>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Progress</span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </div>

          {/* Question Grid with improved spacing */}
          <div className="grid grid-cols-5 gap-2 mb-6">
            {questions.map((_, index) => (
              <motion.button
                key={index}
                className={`w-full h-12 rounded-lg flex items-center justify-center font-medium transition-all ${currentQuestion === index
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50 ring-2 ring-cyan-400"
                  : selectedAnswers[index] !== undefined
                    ? "bg-gradient-to-br from-green-500/20 to-green-600/20 text-green-400 border border-green-500/30"
                    : flaggedQuestions.includes(index)
                      ? "bg-gradient-to-br from-amber-500/20 to-amber-600/20 text-amber-400 border border-amber-500/30"
                      : "bg-neutral-800 text-gray-400 hover:bg-neutral-700"
                  }`}
                whileHover={{ scale: currentQuestion === index ? 1 : 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => goToQuestion(index)}
              >
                {index + 1}
                {flaggedQuestions.includes(index) && (
                  <IconFlag size={10} className="absolute top-1 right-1" />
                )}
              </motion.button>
            ))}
          </div>

          {/* Stats Panel with Gradient Backgrounds */}
          <div className="space-y-3 mb-6">
            <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 border border-green-500/30 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-300 text-sm flex items-center">
                  <IconCheck size={16} className="mr-2 text-green-400" />
                  Answered
                </span>
                <span className="text-green-400 font-bold text-lg">
                  {answeredCount}
                </span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-300 text-sm flex items-center">
                  <IconQuestionMark size={16} className="mr-2 text-yellow-400" />
                  Remaining
                </span>
                <span className="text-yellow-400 font-bold text-lg">
                  {unansweredCount}
                </span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/10 border border-amber-500/30 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-300 text-sm flex items-center">
                  <IconFlag size={16} className="mr-2 text-amber-400" />
                  Flagged
                </span>
                <span className="text-amber-400 font-bold text-lg">
                  {flaggedQuestions.length}
                </span>
              </div>
            </div>
          </div>

          {/* Warning for unanswered questions */}
          {unansweredCount > 0 && (
            <motion.div
              className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-start">
                <IconAlertTriangle size={18} className="text-amber-400 mr-2 mt-0.5" />
                <p className="text-xs text-amber-300">
                  You have {unansweredCount} unanswered question{unansweredCount > 1 ? "s" : ""}.
                  Review before submitting.
                </p>
              </div>
            </motion.div>
          )}

          <div className="mt-auto pt-4 border-t border-neutral-800">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowConfirmSubmit(true)}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white py-3 rounded-lg font-medium shadow-lg shadow-cyan-500/30"
            >
              Submit Quiz
            </motion.button>
          </div>
        </div>

        {/* Main content area with AnimatePresence */}
        <div className="flex-1 overflow-auto p-6 bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900">
          <AnimatePresence mode="wait" custom={questionDirection}>
            <motion.div
              key={currentQuestion}
              custom={questionDirection}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="max-w-4xl mx-auto"
            >
              {/* Question card with enhanced design */}
              <div className="bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 rounded-2xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/10 p-8 mb-6 relative overflow-hidden">
                {/* Animated background gradient */}
                <motion.div
                  className="absolute inset-0 opacity-5"
                  animate={{
                    background: [
                      "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                      "radial-gradient(circle at 100% 100%, #3b82f6 0%, transparent 50%)",
                      "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                    ],
                  }}
                  transition={{ duration: 10, repeat: Infinity }}
                />

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <motion.div
                        className="inline-block px-3 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded-full text-cyan-400 text-sm font-medium mb-3"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        Question {currentQuestion + 1} of {questions.length}
                      </motion.div>
                      <h3 className="text-2xl font-bold text-white">
                        {questions[currentQuestion]?.question ||
                          "Loading question..."}
                      </h3>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => toggleFlagQuestion(currentQuestion)}
                      className={`p-3 rounded-full transition-all ${flaggedQuestions.includes(currentQuestion)
                        ? "bg-gradient-to-br from-amber-500/30 to-amber-600/30 border border-amber-500/50 text-amber-400 shadow-lg shadow-amber-500/30"
                        : "bg-neutral-700/50 border border-neutral-600 text-gray-400 hover:bg-neutral-700"
                        }`}
                    >
                      <IconFlag size={20} />
                    </motion.button>
                  </div>

                  {/* Question Options - Support both multiple choice and fill-in-blank */}
                  <div className="space-y-3 mt-8">
                    {questions[currentQuestion]?.options && questions[currentQuestion].options.length > 0 ? (
                      // Multiple Choice Questions
                      questions[currentQuestion].options.map((option, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          whileHover={{ scale: 1.01, x: 4 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => handleSelectAnswer(currentQuestion, index)}
                          className={`p-5 rounded-xl cursor-pointer border transition-all ${selectedAnswers[currentQuestion] === index
                            ? "bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-500 shadow-lg shadow-cyan-500/30"
                            : "bg-neutral-800/50 border-neutral-700 hover:bg-neutral-800 hover:border-neutral-600"
                            }`}
                        >
                          <div className="flex items-center">
                            <motion.div
                              className={`w-10 h-10 rounded-full flex items-center justify-center mr-4 font-bold ${selectedAnswers[currentQuestion] === index
                                ? "bg-gradient-to-br from-cyan-500 to-blue-500 text-white shadow-lg"
                                : "bg-neutral-700 text-gray-400"
                                }`}
                              whileHover={{ rotate: 360 }}
                              transition={{ duration: 0.5 }}
                            >
                              {selectedAnswers[currentQuestion] === index ? (
                                <IconCheck size={20} />
                              ) : (
                                <span className="text-base">{String.fromCharCode(65 + index)}</span>
                              )}
                            </motion.div>
                            <span className={`text-base ${selectedAnswers[currentQuestion] === index
                              ? "text-white font-medium"
                              : "text-gray-300"
                              }`}>
                              {option}
                            </span>
                          </div>
                        </motion.div>
                      ))
                    ) : (
                      // Fill in the Blank Question
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6"
                      >
                        <label className="block text-gray-300 text-sm font-medium mb-3">
                          Your Answer:
                        </label>
                        <input
                          type="text"
                          value={selectedAnswers[currentQuestion] || ''}
                          onChange={(e) => handleSelectAnswer(currentQuestion, e.target.value)}
                          placeholder="Type your answer here..."
                          className="w-full px-4 py-4 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                          autoFocus
                        />
                        <p className="text-xs text-gray-500 mt-2">
                          💡 Hint: Be as specific as possible in your answer
                        </p>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>

              {/* Navigation buttons with improved design */}
              <div className="flex justify-between items-center">
                <motion.button
                  whileHover={{ scale: currentQuestion === 0 ? 1 : 1.05, x: -5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={prevQuestion}
                  disabled={currentQuestion === 0}
                  className={`px-6 py-3 rounded-lg flex items-center font-medium ${currentQuestion === 0
                    ? "bg-neutral-800/50 text-gray-600 cursor-not-allowed"
                    : "bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 text-white shadow-lg"
                    }`}
                >
                  <IconArrowLeft size={20} className="mr-2" />
                  Previous
                </motion.button>

                {/* Question counter in the middle */}
                <div className="text-gray-400 text-sm">
                  {selectedAnswers[currentQuestion] !== undefined ? (
                    <span className="text-green-400 flex items-center">
                      <IconCheck size={16} className="mr-1" />
                      Answered
                    </span>
                  ) : (
                    <span className="text-gray-400">Not answered</span>
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: currentQuestion === questions.length - 1 ? 1 : 1.05, x: 5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={nextQuestion}
                  disabled={currentQuestion === questions.length - 1}
                  className={`px-6 py-3 rounded-lg flex items-center font-medium ${currentQuestion === questions.length - 1
                    ? "bg-neutral-800/50 text-gray-600 cursor-not-allowed"
                    : "bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 text-white shadow-lg"
                    }`}
                >
                  Next
                  <IconArrowRight size={20} className="ml-2" />
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Enhanced Confirmation modal */}
      <AnimatePresence>
        {showConfirmSubmit && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-[70]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 rounded-2xl border border-cyan-500/30 shadow-2xl p-8 max-w-md w-full relative overflow-hidden"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              {/* Animated background */}
              <motion.div
                className="absolute inset-0 opacity-10"
                animate={{
                  background: [
                    "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                    "radial-gradient(circle at 100% 100%, #3b82f6 0%, transparent 50%)",
                    "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                  ],
                }}
                transition={{ duration: 5, repeat: Infinity }}
              />

              <div className="relative z-10">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center mr-3">
                    <IconQuestionMark size={24} className="text-cyan-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Submit Quiz</h2>
                </div>

                {unansweredCount > 0 ? (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mb-6">
                    <div className="flex items-start">
                      <IconAlertTriangle size={20} className="text-amber-400 mr-3 mt-0.5" />
                      <div>
                        <p className="text-amber-300 font-medium mb-1">
                          {unansweredCount} Unanswered Question{unansweredCount > 1 ? "s" : ""}
                        </p>
                        <p className="text-gray-400 text-sm">
                          You still have {unansweredCount} question{unansweredCount > 1 ? "s" : ""} left to answer.
                          Are you sure you want to submit?
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-6">
                    <div className="flex items-start">
                      <IconCheck size={20} className="text-green-400 mr-3 mt-0.5" />
                      <div>
                        <p className="text-green-300 font-medium mb-1">
                          All Questions Answered!
                        </p>
                        <p className="text-gray-400 text-sm">
                          You've answered all {questions.length} questions. Ready to submit?
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-neutral-800/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-cyan-400">{answeredCount}</div>
                    <div className="text-xs text-gray-400 mt-1">Answered</div>
                  </div>
                  <div className="bg-neutral-800/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-yellow-400">{unansweredCount}</div>
                    <div className="text-xs text-gray-400 mt-1">Remaining</div>
                  </div>
                  <div className="bg-neutral-800/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-amber-400">{flaggedQuestions.length}</div>
                    <div className="text-xs text-gray-400 mt-1">Flagged</div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowConfirmSubmit(false)}
                    className="flex-1 px-6 py-3 bg-neutral-700 hover:bg-neutral-600 text-white rounded-lg font-medium"
                  >
                    Review Again
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSubmitQuiz}
                    disabled={isSubmitting}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-lg font-medium shadow-lg shadow-cyan-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Now"}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizInterface;
