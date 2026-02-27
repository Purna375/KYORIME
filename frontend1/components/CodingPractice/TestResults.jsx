/**
 * Test Results Component
 * 
 * Displays test case execution results and scoring breakdown
 */

"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconCheck,
  IconX,
  IconClock,
  IconDatabase,
  IconTrophy,
  IconAlertCircle,
  IconCircleCheck,
  IconCircleX,
  IconLoader,
} from "@tabler/icons-react";

const TestResults = ({ submission }) => {
  if (!submission) return null;

  const getStatusIcon = (status) => {
    switch (status) {
      case "Accepted":
        return <IconCircleCheck className="text-green-400" size={20} />;
      case "Wrong Answer":
        return <IconCircleX className="text-red-400" size={20} />;
      case "Time Limit Exceeded":
        return <IconClock className="text-yellow-400" size={20} />;
      case "Runtime Error":
      case "Runtime Error (SIGSEGV)":
      case "Runtime Error (NZEC)":
        return <IconAlertCircle className="text-orange-400" size={20} />;
      case "Compilation Error":
        return <IconX className="text-red-400" size={20} />;
      default:
        return <IconLoader className="text-gray-400" size={20} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Accepted":
        return "bg-green-500/10 border-green-500/30 text-green-400";
      case "Wrong Answer":
        return "bg-red-500/10 border-red-500/30 text-red-400";
      case "Time Limit Exceeded":
        return "bg-yellow-500/10 border-yellow-500/30 text-yellow-400";
      case "Runtime Error":
      case "Runtime Error (SIGSEGV)":
      case "Runtime Error (NZEC)":
        return "bg-orange-500/10 border-orange-500/30 text-orange-400";
      case "Compilation Error":
        return "bg-red-500/10 border-red-500/30 text-red-400";
      default:
        return "bg-gray-500/10 border-gray-500/30 text-gray-400";
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return "text-green-400";
    if (score >= 75) return "text-cyan-400";
    if (score >= 60) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
  };

  return (
    <motion.div
      className="bg-gradient-to-br from-neutral-800/80 to-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700 shadow-2xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      {/* Header with Score */}
      <div className="bg-gradient-to-r from-neutral-800 to-neutral-900 p-6 border-b border-neutral-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-cyan-500/20 rounded-lg">
              <IconTrophy className="text-cyan-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Submission Results</h3>
              <p className="text-gray-400 text-sm">
                {submission.passed_test_cases}/{submission.total_test_cases} test cases passed
              </p>
            </div>
          </div>

          {/* Score Display */}
          <div className="text-center">
            <div className={`text-4xl font-bold ${getScoreColor(submission.score)}`}>
              {Math.round(submission.score)}
            </div>
            <div className="text-gray-400 text-sm">/ 100</div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-neutral-800/50 rounded-lg p-3 border border-neutral-700">
            <div className="flex items-center gap-2 mb-1">
              <IconCheck size={16} className="text-green-400" />
              <span className="text-xs text-gray-400">Passed</span>
            </div>
            <div className="text-lg font-semibold text-green-400">
              {submission.passed_test_cases}
            </div>
          </div>

          <div className="bg-neutral-800/50 rounded-lg p-3 border border-neutral-700">
            <div className="flex items-center gap-2 mb-1">
              <IconX size={16} className="text-red-400" />
              <span className="text-xs text-gray-400">Failed</span>
            </div>
            <div className="text-lg font-semibold text-red-400">
              {submission.failed_test_cases}
            </div>
          </div>

          <div className="bg-neutral-800/50 rounded-lg p-3 border border-neutral-700">
            <div className="flex items-center gap-2 mb-1">
              <IconClock size={16} className="text-cyan-400" />
              <span className="text-xs text-gray-400">Avg Time</span>
            </div>
            <div className="text-lg font-semibold text-cyan-400">
              {submission.avg_execution_time?.toFixed(1) || 0}ms
            </div>
          </div>

          <div className="bg-neutral-800/50 rounded-lg p-3 border border-neutral-700">
            <div className="flex items-center gap-2 mb-1">
              <IconDatabase size={16} className="text-purple-400" />
              <span className="text-xs text-gray-400">Avg Memory</span>
            </div>
            <div className="text-lg font-semibold text-purple-400">
              {submission.avg_memory_used?.toFixed(1) || 0}KB
            </div>
          </div>
        </div>
      </div>

      {/* Test Case Results */}
      <div className="p-6 space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
        <h4 className="text-sm font-semibold text-gray-400 mb-3">Test Case Details</h4>


        <AnimatePresence>
          {(submission.test_results || submission.testResults) && (submission.test_results || submission.testResults).map((result, idx) => (
            <motion.div
              key={idx}
              className={`border rounded-lg p-4 ${getStatusColor(result.status)}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  {getStatusIcon(result.status)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-sm">
                        Test Case {result.test_case_number}
                        {result.is_sample && (
                          <span className="ml-2 text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded">
                            Sample
                          </span>
                        )}
                        {!result.is_public && (
                          <span className="ml-2 text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded">
                            Hidden
                          </span>
                        )}
                      </span>
                      <span className="font-medium text-sm">{result.status}</span>
                    </div>

                    {/* Show details only for public test cases */}
                    {result.is_public && (
                      <div className="space-y-2 mt-3">
                        {result.execution_time && (
                          <div className="flex items-center gap-2 text-xs">
                            <IconClock size={14} />
                            <span>Time: {result.execution_time?.toFixed(2)}ms</span>
                          </div>
                        )}

                        {result.memory_used && (
                          <div className="flex items-center gap-2 text-xs">
                            <IconDatabase size={14} />
                            <span>Memory: {result.memory_used?.toFixed(2)}KB</span>
                          </div>
                        )}

                        {result.status === "Wrong Answer" && result.expected_output && (
                          <div className="mt-3 space-y-2">
                            <div>
                              <label className="text-xs font-medium opacity-75">Expected Output:</label>
                              <pre className="bg-black/20 rounded p-2 mt-1 text-xs font-mono overflow-x-auto">
                                {result.expected_output}
                              </pre>
                            </div>
                            {result.actual_output && (
                              <div>
                                <label className="text-xs font-medium opacity-75">Your Output:</label>
                                <pre className="bg-black/20 rounded p-2 mt-1 text-xs font-mono overflow-x-auto">
                                  {result.actual_output}
                                </pre>
                              </div>
                            )}
                          </div>
                        )}

                        {result.error_message && (
                          <div className="mt-3">
                            <label className="text-xs font-medium opacity-75">Error:</label>
                            <pre className="bg-black/20 rounded p-2 mt-1 text-xs font-mono overflow-x-auto">
                              {result.error_message}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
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
          background: rgba(96, 165, 250, 0.3);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(96, 165, 250, 0.5);
        }
      `}</style>
    </motion.div>
  );
};

export default TestResults;
