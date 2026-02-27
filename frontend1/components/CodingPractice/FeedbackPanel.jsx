/**
 * AI Feedback Panel Component
 * 
 * Displays AI-generated feedback after code evaluation
 */

"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  IconBrain,
  IconBulb,
  IconRocket,
  IconBook,
  IconAlertTriangle,
  IconThumbUp,
  IconThumbDown,
  IconLoader2,
  IconSparkles,
} from "@tabler/icons-react";
import codingPracticeAPI from "@/lib/codingPracticeAPI";

const FeedbackPanel = ({ submissionId }) => {
  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (submissionId) {
      fetchFeedback();
    }
  }, [submissionId]);

  const fetchFeedback = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await codingPracticeAPI.generateFeedback(submissionId);

      if (result.success) {
        setFeedback(result.feedback);
      } else {
        const errorMsg = result.error || result.message || "";

        // If submission is not yet evaluated, retry logic
        if (errorMsg.includes("not yet evaluated")) {
          // Retry 1: Wait 3 seconds
          setTimeout(async () => {
            try {
              const retry1 = await codingPracticeAPI.generateFeedback(submissionId);
              if (retry1.success) {
                setFeedback(retry1.feedback);
              } else if ((retry1.error || "").includes("not yet evaluated")) {
                // Retry 2: Wait another 5 seconds
                setTimeout(async () => {
                  const retry2 = await codingPracticeAPI.generateFeedback(submissionId);
                  if (retry2.success) {
                    setFeedback(retry2.feedback);
                  } else {
                    // Final failure
                    setError("Analysis pending... please click retry manually.");
                  }
                }, 5000);
              } else {
                setError(retry1.error || "Failed to generate feedback.");
              }
            } catch (retryEx) {
              console.error("Retry exception:", retryEx);
            }
          }, 3000);
          return;
        }

        // Other API error
        setError(errorMsg || "Failed to generate feedback.");
      }
    } catch (err) {
      console.error("Network error fetching feedback:", err);
      setError("Failed to generate feedback. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <motion.div
        className="bg-gradient-to-br from-neutral-800/80 to-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700 p-8 shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex flex-col items-center justify-center gap-4 py-12">
          <IconLoader2 className="animate-spin text-cyan-400" size={48} />
          <p className="text-gray-400 text-center">
            AI is analyzing your code and generating personalized feedback...
          </p>
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        className="bg-gradient-to-br from-neutral-800/80 to-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700 p-8 shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center py-8">
          <IconAlertTriangle className="text-red-400 mx-auto mb-4" size={48} />
          <p className="text-red-400">{error}</p>
          <button
            onClick={fetchFeedback}
            className="mt-4 px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </motion.div>
    );
  }

  if (!feedback) return null;

  const parsedStrengths = typeof feedback.strengths === 'string'
    ? JSON.parse(feedback.strengths)
    : feedback.strengths;

  const parsedWeaknesses = typeof feedback.weaknesses === 'string'
    ? JSON.parse(feedback.weaknesses)
    : feedback.weaknesses;

  const parsedTopics = typeof feedback.recommended_topics === 'string'
    ? JSON.parse(feedback.recommended_topics)
    : feedback.recommended_topics;

  return (
    <motion.div
      className="bg-gradient-to-br from-neutral-800/80 to-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700 shadow-2xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 p-6 border-b border-neutral-700">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-500/20 rounded-lg">
            <IconBrain className="text-purple-400" size={28} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              AI Feedback
              <IconSparkles className="text-yellow-400" size={20} />
            </h3>
            <p className="text-gray-400 text-sm">
              Personalized insights to improve your solution
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6 max-h-[600px] overflow-y-auto custom-scrollbar">
        {/* Overall Analysis */}
        {feedback.overall_analysis && (
          <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <IconBook className="text-cyan-400" size={20} />
              Overall Analysis
            </h4>
            <p className="text-gray-300 leading-relaxed">{feedback.overall_analysis}</p>
          </div>
        )}

        {/* Strengths */}
        {parsedStrengths && parsedStrengths.length > 0 && (
          <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-green-400 mb-3 flex items-center gap-2">
              <IconThumbUp size={20} />
              What You Did Well
            </h4>
            <ul className="space-y-2">
              {parsedStrengths.map((strength, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-300">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Weaknesses */}
        {parsedWeaknesses && parsedWeaknesses.length > 0 && (
          <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-yellow-400 mb-3 flex items-center gap-2">
              <IconThumbDown size={20} />
              Areas for Improvement
            </h4>
            <ul className="space-y-2">
              {parsedWeaknesses.map((weakness, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-300">
                  <span className="text-yellow-400 mt-1">⚠</span>
                  <span>{weakness}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Correctness Feedback */}
        {feedback.correctness_feedback && (
          <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <IconAlertTriangle className="text-red-400" size={20} />
              Logic & Correctness
            </h4>
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
              {feedback.correctness_feedback}
            </p>
          </div>
        )}

        {/* Optimization Suggestions */}
        {feedback.optimization_suggestions && (
          <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <IconRocket className="text-blue-400" size={20} />
              Optimization Opportunities
            </h4>
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
              {feedback.optimization_suggestions}
            </p>
          </div>
        )}

        {/* Best Practices */}
        {feedback.best_practices && (
          <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <IconBulb className="text-yellow-400" size={20} />
              Best Practices
            </h4>
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
              {feedback.best_practices}
            </p>
          </div>
        )}

        {/* Edge Cases */}
        {feedback.edge_cases_missed && (
          <div className="bg-orange-500/5 border border-orange-500/20 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-orange-400 mb-3 flex items-center gap-2">
              <IconAlertTriangle size={20} />
              Edge Cases to Consider
            </h4>
            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
              {feedback.edge_cases_missed}
            </p>
          </div>
        )}

        {/* Recommended Topics */}
        {parsedTopics && parsedTopics.length > 0 && (
          <div className="bg-purple-500/5 border border-purple-500/20 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-purple-400 mb-3 flex items-center gap-2">
              <IconBook size={20} />
              Topics to Study
            </h4>
            <div className="flex flex-wrap gap-2">
              {parsedTopics.map((topic, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-purple-500/10 text-purple-300 rounded-full text-sm border border-purple-500/20"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Next Steps */}
        {feedback.next_steps && (
          <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-lg p-5">
            <h4 className="text-lg font-semibold text-cyan-400 mb-3">📝 Next Steps</h4>
            <p className="text-gray-300 leading-relaxed">{feedback.next_steps}</p>
          </div>
        )}

        {/* Encouragement */}
        {feedback.encouragement && (
          <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-lg p-5 text-center">
            <p className="text-cyan-300 font-medium italic">"{feedback.encouragement}"</p>
          </div>
        )}
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(23, 23, 23, 0.5);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.3);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.5);
        }
      `}</style>
    </motion.div>
  );
};

export default FeedbackPanel;
