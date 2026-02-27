import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconArrowLeft,
  IconRepeat,
  IconCheck,
  IconX,
  IconBrain,
  IconChartBar,
  IconList,
  IconTrophy,
  IconClock,
  IconTarget,
  IconStar,
  IconSparkles,
  IconDownload,
} from "@tabler/icons-react";
import useApi from "@/utils/api";

const QuizResults = ({ quizInfo, results, onClose, onRetry }) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [resultSaved, setResultSaved] = useState(false);
  const [error, setError] = useState(null);

  const { quizApi } = useApi();

  // Lock body scroll and maintain fullscreen when results are showing
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';

    // Ensure fullscreen is still active
    const enterFullscreen = async () => {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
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

      // Exit fullscreen when results close
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => console.log('Exit fullscreen failed:', err));
      }
    };
  }, []);

  // Enhanced saveResultsAndFetchAnalysis function with better error handling
  useEffect(() => {
    const loadAnalysis = async () => {
      try {
        setIsLoading(true);

        // Check if we have feedback from backend
        if (results.feedback) {
          console.log("Using AI feedback from backend");

          // Try to parse feedback as JSON
          try {
            const feedbackJson = JSON.parse(results.feedback);
            setAnalysis({
              assessment: feedbackJson.overallAssessment || feedbackJson.assessment || results.feedback,
              strengths: feedbackJson.strengths || [],
              weaknesses: feedbackJson.areasForImprovement || [],
              tips: feedbackJson.actionableTips || [],
              studyRecommendations: feedbackJson.studyRecommendations || [],
              motivationalMessage: feedbackJson.motivationalMessage || '',
            });
          } catch (parseError) {
            // If not JSON, use as plain text
            console.log("Feedback is plain text, using fallback structure");
            setAnalysis({
              assessment: results.feedback,
              strengths: [],
              weaknesses: [],
              tips: [],
              studyRecommendations: [],
              motivationalMessage: '',
            });
          }
          setResultSaved(true);
        } else {
          // Fallback to generated analysis
          console.log("Generating fallback analysis");
          setAnalysis(generateFallbackAnalysis());
          setResultSaved(true);
        }
      } catch (error) {
        console.error("Error loading analysis:", error);
        setError(`Error: ${error.message || "Unknown error occurred"}`);
        setAnalysis(generateFallbackAnalysis());
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalysis();
  }, [results]);

  // Fallback analysis generator
  const generateFallbackAnalysis = () => {
    const percentage = Math.round((results.score / results.total) * 100);
    return {
      assessment: `You scored ${results.score} out of ${results.total} (${percentage}%) on this ${quizInfo.difficulty} difficulty quiz about ${quizInfo.topic}.`,
      strengths: ["Quiz completed successfully"],
      weaknesses: ["Additional analysis could not be generated"],
      tips: ["Review the questions you answered incorrectly", "Study the core concepts of the topic"],
      studyRecommendations: ["Review materials on this topic", "Consider practicing with more quizzes"],
      motivationalMessage: "Every quiz you take helps you learn and grow. Keep going!"
    };
  };

  // Format time for display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs} sec`;
  };

  // Calculate percentage score
  const percentage = Math.round((results.score / results.total) * 100);

  // Get performance level
  const getPerformanceLevel = () => {
    if (percentage >= 90) return { text: "Excellent! 🏆", color: "text-yellow-400", bg: "bg-yellow-500/20", border: "border-yellow-500/50" };
    if (percentage >= 75) return { text: "Great Job! ⭐", color: "text-green-400", bg: "bg-green-500/20", border: "border-green-500/50" };
    if (percentage >= 60) return { text: "Good Work! 👍", color: "text-blue-400", bg: "bg-blue-500/20", border: "border-blue-500/50" };
    if (percentage >= 40) return { text: "Keep Practicing! 💪", color: "text-amber-400", bg: "bg-amber-500/20", border: "border-amber-500/50" };
    return { text: "Room for Improvement! 📚", color: "text-red-400", bg: "bg-red-500/20", border: "border-red-500/50" };
  };

  const performanceLevel = getPerformanceLevel();

  // Group answered questions by correctness with more robust error handling
  // Group answered questions by correctness with more robust error handling
  const correctAnswers = [];
  const incorrectAnswers = [];

  if (results.detailedAnswers && Array.isArray(results.detailedAnswers)) {
    results.detailedAnswers.forEach((item, idx) => {
      const data = {
        index: item.index !== undefined ? item.index : idx,
        question: item.question,
        options: item.options,
        userAnswer: item.userAnswer,
        correctAnswer: item.correctAnswer,
        isCorrect: item.isCorrect,
      };
      if (item.isCorrect) {
        correctAnswers.push(data);
      } else {
        incorrectAnswers.push(data);
      }
    });
  } else {
    // Fallback logic
    Object.entries(results.answers || {}).forEach(([questionIndex, answerIndex]) => {
      // Make sure quizInfo.questions exists and this index exists in it
      if (quizInfo.questions && quizInfo.questions[questionIndex]) {
        const question = quizInfo.questions[questionIndex];

        // Convert to numbers to ensure proper comparison
        const userAnswer = Number(answerIndex);
        const correctAnswer = Number(question.correctAnswer);

        // If correctAnswer is null/undefined (hidden), we can't determine correctness on frontend
        // rely on whatever stats passed, or assume incorrect
        const isCorrect = question.correctAnswer != null && correctAnswer === userAnswer;

        const questionData = {
          index: parseInt(questionIndex),
          question: question.question,
          options: question.options,
          userAnswer: userAnswer,
          correctAnswer: correctAnswer,
          isCorrect,
        };

        if (isCorrect) {
          correctAnswers.push(questionData);
        } else {
          incorrectAnswers.push(questionData);
        }
      }
    });
  }

  return (
    <div className="fixed inset-0 bg-neutral-950 z-[9999] flex flex-col overflow-hidden">
      {/* Enhanced Header with gradient and animations */}
      <div className="bg-gradient-to-r from-neutral-800 via-neutral-900 to-neutral-800 p-6 border-b border-cyan-500/30 shadow-2xl relative overflow-hidden">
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
          transition={{ duration: 10, repeat: Infinity }}
        />

        <div className="relative z-10 flex justify-between items-start">
          <div>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center mb-2"
            >
              <div className={`w-12 h-12 rounded-full ${performanceLevel.bg} border ${performanceLevel.border} flex items-center justify-center mr-3`}>
                <IconTrophy size={24} className={performanceLevel.color} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Quiz Complete!
                </h2>
                <p className={`text-lg font-medium ${performanceLevel.color}`}>
                  {performanceLevel.text}
                </p>
              </div>
            </motion.div>

            <p className="text-gray-400 ml-15">
              {quizInfo.topic || "Quiz"} • {quizInfo.difficulty || "Standard"} Difficulty
            </p>
          </div>

          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              onClick={onRetry}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-5 py-2.5 rounded-lg flex items-center font-medium shadow-lg shadow-amber-500/30"
            >
              <IconRepeat size={20} className="mr-2" /> Retry Quiz
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              onClick={onClose}
              className="bg-gradient-to-r from-neutral-700 to-neutral-800 hover:from-neutral-600 hover:to-neutral-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg"
            >
              Close
            </motion.button>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 grid grid-cols-4 gap-4"
        >
          <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-xs mb-1">Score</p>
                <p className="text-2xl font-bold text-white">
                  {results.score}<span className="text-gray-400 text-lg">/{results.total}</span>
                </p>
              </div>
              <IconTarget size={32} className="text-cyan-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-xs mb-1">Percentage</p>
                <p className="text-2xl font-bold text-white">{percentage}%</p>
              </div>
              <IconChartBar size={32} className="text-purple-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-xs mb-1">Time Taken</p>
                <p className="text-2xl font-bold text-white">{formatTime(results.timeSpent)}</p>
              </div>
              <IconClock size={32} className="text-green-400" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 border border-yellow-500/30 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-xs mb-1">Accuracy</p>
                <p className="text-2xl font-bold text-white">
                  {correctAnswers.length}/{Object.keys(results.answers || {}).length}
                </p>
              </div>
              <IconStar size={32} className="text-yellow-400" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Enhanced Tab Navigation */}
      <div className="bg-gradient-to-r from-neutral-800 to-neutral-900 px-6 border-b border-neutral-700">
        <div className="flex max-w-4xl mx-auto">
          {[
            { id: "overview", label: "Overview", icon: IconChartBar },
            { id: "review", label: "Review Questions", icon: IconList },
            { id: "analysis", label: "AI Analysis", icon: IconBrain },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`py-4 px-6 font-medium text-sm relative ${activeTab === tab.id
                  ? "text-cyan-400"
                  : "text-gray-400 hover:text-gray-300"
                }`}
            >
              <div className="flex items-center">
                <tab.icon size={18} className="mr-2" />
                {tab.label}
              </div>
              {activeTab === tab.id && (
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-500"
                  layoutId="activeTab"
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-6 bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900">
        <div className="max-w-4xl mx-auto">
          {/* Error message if there is one */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 mb-6 text-white"
            >
              {error}
            </motion.div>
          )}

          {/* Overview Tab */}
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Performance Overview Card */}
                <div className="bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 rounded-2xl border border-cyan-500/30 shadow-2xl p-8 mb-6 relative overflow-hidden">
                  {/* Animated background */}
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
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold text-white flex items-center">
                        <IconSparkles className="mr-2 text-cyan-400" size={28} />
                        Performance Analysis
                      </h3>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-cyan-400 text-sm font-medium flex items-center"
                      >
                        <IconDownload size={16} className="mr-2" />
                        Download Report
                      </motion.button>
                    </div>

                    {/* Circular Progress Indicator */}
                    <div className="flex justify-center mb-8">
                      <div className="relative">
                        <svg width="240" height="240" className="transform -rotate-90">
                          {/* Background circle */}
                          <circle
                            cx="120"
                            cy="120"
                            r="100"
                            fill="none"
                            stroke="#262626"
                            strokeWidth="20"
                          />
                          {/* Progress circle */}
                          <motion.circle
                            cx="120"
                            cy="120"
                            r="100"
                            fill="none"
                            stroke="url(#gradient)"
                            strokeWidth="20"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 100}`}
                            initial={{ strokeDashoffset: 2 * Math.PI * 100 }}
                            animate={{ strokeDashoffset: 2 * Math.PI * 100 * (1 - percentage / 100) }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                          />
                          <defs>
                            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#06b6d4" />
                              <stop offset="100%" stopColor="#3b82f6" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5, type: "spring" }}
                            className="text-6xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent"
                          >
                            {percentage}%
                          </motion.div>
                          <p className="text-gray-400 text-sm mt-2">Your Score</p>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-4 text-center"
                      >
                        <IconCheck size={32} className="mx-auto text-green-400 mb-2" />
                        <div className="text-3xl font-bold text-green-400">{correctAnswers.length}</div>
                        <div className="text-xs text-gray-400 mt-1">Correct</div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-gradient-to-br from-red-500/10 to-rose-500/10 border border-red-500/30 rounded-xl p-4 text-center"
                      >
                        <IconX size={32} className="mx-auto text-red-400 mb-2" />
                        <div className="text-3xl font-bold text-red-400">{incorrectAnswers.length}</div>
                        <div className="text-xs text-gray-400 mt-1">Incorrect</div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/30 rounded-xl p-4 text-center"
                      >
                        <IconClock size={32} className="mx-auto text-blue-400 mb-2" />
                        <div className="text-3xl font-bold text-blue-400">{Math.round(results.timeSpent / results.total)}</div>
                        <div className="text-xs text-gray-400 mt-1">Sec/Question</div>
                      </motion.div>

                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-4 text-center"
                      >
                        <IconTrophy size={32} className="mx-auto text-purple-400 mb-2" />
                        <div className="text-3xl font-bold text-purple-400">{Math.round((correctAnswers.length / Object.keys(results.answers || {}).length) * 100) || 0}%</div>
                        <div className="text-xs text-gray-400 mt-1">Accuracy</div>
                      </motion.div>
                    </div>

                    {/* Performance Breakdown */}
                    <div className="bg-neutral-800/50 rounded-xl p-6 mb-6">
                      <h4 className="text-white font-semibold mb-4 flex items-center">
                        <IconChartBar size={20} className="mr-2 text-cyan-400" />
                        Performance Breakdown
                      </h4>

                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-400">Correct Answers</span>
                            <span className="text-green-400 font-medium">{correctAnswers.length}/{results.total}</span>
                          </div>
                          <div className="h-3 bg-neutral-700 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${(correctAnswers.length / results.total) * 100}%` }}
                              transition={{ duration: 1, delay: 0.5 }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-400">Time Efficiency</span>
                            <span className="text-blue-400 font-medium">
                              {Math.round((results.timeSpent / (results.total * 120)) * 100)}% of allotted time
                            </span>
                          </div>
                          <div className="h-3 bg-neutral-700 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min((results.timeSpent / (results.total * 120)) * 100, 100)}%` }}
                              transition={{ duration: 1, delay: 0.7 }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Quick Analysis */}
                    <div className={`${performanceLevel.bg} border ${performanceLevel.border} rounded-xl p-6`}>
                      <h4 className={`${performanceLevel.color} font-semibold mb-3 flex items-center text-lg`}>
                        <IconBrain size={22} className="mr-2" />
                        Quick Assessment
                      </h4>
                      {isLoading ? (
                        <div className="text-gray-400 flex items-center">
                          <div className="animate-spin mr-2">⏳</div>
                          Generating AI analysis...
                        </div>
                      ) : (
                        <p className="text-gray-300 leading-relaxed">
                          {analysis?.assessment || `You scored ${results.score} out of ${results.total} (${percentage}%) on this ${quizInfo.difficulty} difficulty quiz about ${quizInfo.topic}.`}
                        </p>
                      )}

                      {/* Save Status */}
                      <div className="mt-4 pt-4 border-t border-current opacity-50">
                        {resultSaved ? (
                          <span className="text-current text-sm flex items-center">
                            <IconCheck size={16} className="mr-2" /> Results saved to your profile
                          </span>
                        ) : (
                          <span className="text-current text-sm flex items-center">
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              className="mr-2"
                            >
                              ⏳
                            </motion.div>
                            Saving results...
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Review Questions Tab */}
            {activeTab === "review" && (
              <motion.div
                key="review"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 rounded-2xl border border-cyan-500/30 shadow-2xl p-8 mb-6">
                  <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
                    <IconList size={28} className="mr-2 text-cyan-400" />
                    Detailed Question Review
                  </h3>

                  {/* Question Stats */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300 font-medium">Correct Answers</span>
                        <span className="text-2xl font-bold text-green-400">{correctAnswers.length}</span>
                      </div>
                    </div>
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300 font-medium">Incorrect Answers</span>
                        <span className="text-2xl font-bold text-red-400">{incorrectAnswers.length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Incorrect Questions First */}
                  {incorrectAnswers.length > 0 && (
                    <div className="mb-8">
                      <h4 className="text-lg font-semibold text-red-400 mb-4 flex items-center">
                        <IconX size={22} className="mr-2" />
                        Questions to Review ({incorrectAnswers.length})
                      </h4>
                      <div className="space-y-4">
                        {incorrectAnswers.map((q, idx) => (
                          <motion.div
                            key={`incorrect-${q.index}`}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-gradient-to-br from-red-500/5 to-rose-500/5 border border-red-500/30 rounded-xl p-6 hover:border-red-500/50 transition-colors"
                          >
                            <div className="flex items-start">
                              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center mr-4 flex-shrink-0">
                                <IconX size={20} className="text-red-400" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-3">
                                  <h5 className="text-white font-medium">Question {q.index + 1}</h5>
                                  <span className="text-xs text-red-400 bg-red-500/10 px-2 py-1 rounded">
                                    Incorrect
                                  </span>
                                </div>
                                <p className="text-gray-200 mb-4 text-base leading-relaxed">{q.question}</p>

                                <div className="space-y-2">
                                  {q.options && q.options.map((option, optIdx) => (
                                    <div
                                      key={optIdx}
                                      className={`p-3 rounded-lg flex items-center transition-all ${optIdx === q.userAnswer && optIdx !== q.correctAnswer
                                          ? "bg-red-500/10 border border-red-500/30"
                                          : optIdx === q.correctAnswer
                                            ? "bg-green-500/10 border border-green-500/30"
                                            : "bg-neutral-800/50 border border-neutral-700"
                                        }`}
                                    >
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 font-medium ${optIdx === q.correctAnswer
                                          ? "bg-green-500/20 text-green-400"
                                          : optIdx === q.userAnswer
                                            ? "bg-red-500/20 text-red-400"
                                            : "bg-neutral-700 text-gray-400"
                                        }`}>
                                        {String.fromCharCode(65 + optIdx)}
                                      </div>
                                      <span className={`flex-1 ${optIdx === q.correctAnswer || optIdx === q.userAnswer
                                          ? "text-white font-medium"
                                          : "text-gray-400"
                                        }`}>
                                        {option}
                                      </span>
                                      {optIdx === q.userAnswer && optIdx !== q.correctAnswer && (
                                        <div className="flex items-center text-red-400 text-sm">
                                          <span className="mr-1">Your answer</span>
                                          <IconX size={18} />
                                        </div>
                                      )}
                                      {optIdx === q.correctAnswer && (
                                        <div className="flex items-center text-green-400 text-sm">
                                          <span className="mr-1">Correct</span>
                                          <IconCheck size={18} />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Correct Questions */}
                  {correctAnswers.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-green-400 mb-4 flex items-center">
                        <IconCheck size={22} className="mr-2" />
                        Correctly Answered ({correctAnswers.length})
                      </h4>
                      <div className="space-y-4">
                        {correctAnswers.map((q, idx) => (
                          <motion.div
                            key={`correct-${q.index}`}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: (incorrectAnswers.length + idx) * 0.1 }}
                            className="bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/30 rounded-xl p-6 hover:border-green-500/50 transition-colors"
                          >
                            <div className="flex items-start">
                              <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center mr-4 flex-shrink-0">
                                <IconCheck size={20} className="text-green-400" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-3">
                                  <h5 className="text-white font-medium">Question {q.index + 1}</h5>
                                  <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded">
                                    Correct
                                  </span>
                                </div>
                                <p className="text-gray-200 mb-4 text-base leading-relaxed">{q.question}</p>

                                <div className="space-y-2">
                                  {q.options && q.options.map((option, optIdx) => (
                                    <div
                                      key={optIdx}
                                      className={`p-3 rounded-lg flex items-center transition-all ${optIdx === q.correctAnswer
                                          ? "bg-green-500/10 border border-green-500/30"
                                          : "bg-neutral-800/30 border border-neutral-700/50"
                                        }`}
                                    >
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 font-medium ${optIdx === q.correctAnswer
                                          ? "bg-green-500/20 text-green-400"
                                          : "bg-neutral-700 text-gray-500"
                                        }`}>
                                        {String.fromCharCode(65 + optIdx)}
                                      </div>
                                      <span className={`flex-1 ${optIdx === q.correctAnswer ? "text-white font-medium" : "text-gray-500"
                                        }`}>
                                        {option}
                                      </span>
                                      {optIdx === q.correctAnswer && (
                                        <div className="flex items-center text-green-400 text-sm">
                                          <IconCheck size={18} />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}

                  {incorrectAnswers.length === 0 && correctAnswers.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-gray-400 text-lg">No questions to review</div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* AI Analysis Tab */}
            {activeTab === "analysis" && (
              <motion.div
                key="analysis"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <div className="bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 rounded-2xl border border-cyan-500/30 shadow-2xl p-8 mb-6 relative overflow-hidden">
                  {/* Animated background */}
                  <motion.div
                    className="absolute inset-0 opacity-5"
                    animate={{
                      background: [
                        "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                        "radial-gradient(circle at 100% 100%, #a855f7 0%, transparent 50%)",
                        "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                      ],
                    }}
                    transition={{ duration: 10, repeat: Infinity }}
                  />

                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
                      <IconBrain size={28} className="mr-2 text-cyan-400" />
                      AI-Powered Performance Analysis
                    </h3>

                    {isLoading ? (
                      <div className="flex flex-col items-center justify-center py-16">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full mb-4"
                        />
                        <div className="text-cyan-400 text-lg font-medium">Generating AI analysis...</div>
                        <p className="text-gray-400 text-sm mt-2">Please wait while we analyze your performance</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Overall Assessment */}
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 }}
                          className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-6"
                        >
                          <h4 className="text-xl font-semibold text-cyan-400 mb-3 flex items-center">
                            <IconSparkles size={22} className="mr-2" />
                            Overall Assessment
                          </h4>
                          <p className="text-gray-200 leading-relaxed text-base">
                            {analysis?.assessment || `You scored ${results.score} out of ${results.total} (${percentage}%) on this ${quizInfo.difficulty} difficulty quiz about ${quizInfo.topic}. Your performance indicates ${percentage >= 75 ? "strong understanding" : percentage >= 50 ? "moderate understanding" : "developing understanding"} of the subject matter.`}
                          </p>
                        </motion.div>

                        {/* Strengths */}
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                          className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-6"
                        >
                          <h4 className="text-xl font-semibold text-green-400 mb-4 flex items-center">
                            <IconCheck size={22} className="mr-2" />
                            Your Strengths
                          </h4>
                          <ul className="space-y-3">
                            {analysis?.strengths && analysis.strengths.length > 0 ?
                              analysis.strengths.map((strength, idx) => (
                                <motion.li
                                  key={idx}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.3 + idx * 0.1 }}
                                  className="flex items-start bg-green-500/5 p-3 rounded-lg"
                                >
                                  <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                                    <IconCheck size={14} className="text-green-400" />
                                  </div>
                                  <span className="text-gray-200 leading-relaxed">{strength}</span>
                                </motion.li>
                              )) :
                              <li className="text-gray-300">Quiz completed successfully</li>
                            }
                          </ul>
                        </motion.div>

                        {/* Areas for Improvement */}
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 }}
                          className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-6"
                        >
                          <h4 className="text-xl font-semibold text-amber-400 mb-4 flex items-center">
                            <IconTarget size={22} className="mr-2" />
                            Areas for Improvement
                          </h4>
                          <ul className="space-y-3">
                            {analysis?.weaknesses && analysis.weaknesses.length > 0 ?
                              analysis.weaknesses.map((weakness, idx) => (
                                <motion.li
                                  key={idx}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.5 + idx * 0.1 }}
                                  className="flex items-start bg-amber-500/5 p-3 rounded-lg"
                                >
                                  <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                                    <IconTarget size={14} className="text-amber-400" />
                                  </div>
                                  <span className="text-gray-200 leading-relaxed">{weakness}</span>
                                </motion.li>
                              )) :
                              <li className="text-gray-300">Continue practicing to refine your skills</li>
                            }
                          </ul>
                        </motion.div>

                        {/* Actionable Tips */}
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 }}
                          className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/30 rounded-xl p-6"
                        >
                          <h4 className="text-xl font-semibold text-blue-400 mb-4 flex items-center">
                            <IconSparkles size={22} className="mr-2" />
                            Actionable Tips
                          </h4>
                          <ul className="space-y-3">
                            {analysis?.tips && analysis.tips.length > 0 ?
                              analysis.tips.map((tip, idx) => (
                                <motion.li
                                  key={idx}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.7 + idx * 0.1 }}
                                  className="flex items-start bg-blue-500/5 p-3 rounded-lg"
                                >
                                  <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                                    <span className="text-blue-400 font-bold text-xs">{idx + 1}</span>
                                  </div>
                                  <span className="text-gray-200 leading-relaxed">{tip}</span>
                                </motion.li>
                              )) :
                              <li className="text-gray-300">Review the questions you answered incorrectly</li>
                            }
                          </ul>
                        </motion.div>

                        {/* Study Recommendations */}
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8 }}
                          className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-6"
                        >
                          <h4 className="text-xl font-semibold text-purple-400 mb-4 flex items-center">
                            <IconBrain size={22} className="mr-2" />
                            Study Recommendations
                          </h4>
                          <ul className="space-y-3">
                            {analysis?.studyRecommendations && analysis.studyRecommendations.length > 0 ?
                              analysis.studyRecommendations.map((rec, idx) => (
                                <motion.li
                                  key={idx}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.9 + idx * 0.1 }}
                                  className="flex items-start bg-purple-500/5 p-3 rounded-lg"
                                >
                                  <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                                    <IconBrain size={14} className="text-purple-400" />
                                  </div>
                                  <span className="text-gray-200 leading-relaxed">{rec}</span>
                                </motion.li>
                              )) :
                              <li className="text-gray-300">Review materials on this topic and practice with more quizzes</li>
                            }
                          </ul>
                        </motion.div>

                        {/* Motivational Message */}
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 1, type: "spring" }}
                          className="bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 border border-cyan-500/30 rounded-xl p-8 text-center relative overflow-hidden"
                        >
                          <motion.div
                            className="absolute inset-0"
                            animate={{
                              background: [
                                "linear-gradient(45deg, rgba(6, 182, 212, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)",
                                "linear-gradient(225deg, rgba(168, 85, 247, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)",
                                "linear-gradient(45deg, rgba(6, 182, 212, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)",
                              ],
                            }}
                            transition={{ duration: 5, repeat: Infinity }}
                          />
                          <div className="relative z-10">
                            <motion.div
                              animate={{ rotate: [0, 10, -10, 0] }}
                              transition={{ duration: 2, repeat: Infinity }}
                              className="text-5xl mb-4"
                            >
                              🎯
                            </motion.div>
                            <h4 className="text-2xl font-bold text-cyan-400 mb-3">
                              Keep Going!
                            </h4>
                            <p className="text-gray-200 text-lg leading-relaxed max-w-2xl mx-auto">
                              {analysis?.motivationalMessage || "Every quiz you take helps you learn and grow. Keep practicing to improve your skills!"}
                            </p>
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default QuizResults;
