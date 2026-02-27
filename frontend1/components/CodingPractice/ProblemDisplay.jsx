/**
 * Problem Display Component
 * 
 * Displays the generated problem with all details
 */

"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  IconBook,
  IconArrowRight,
  IconTerminal2,
  IconAlertCircle,
  IconClock,
  IconDatabase,
  IconBulb,
  IconTag,
} from "@tabler/icons-react";

const ProblemDisplay = ({ problem, compact = false }) => {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case "easy":
        return "text-green-400 bg-green-500/10 border-green-500/20";
      case "medium":
        return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
      case "hard":
        return "text-red-400 bg-red-500/10 border-red-500/20";
      default:
        return "text-gray-400 bg-gray-500/10 border-gray-500/20";
    }
  };

  return (
    <motion.div
      className={`bg-neutral-900/50 backdrop-blur-sm rounded-xl border border-neutral-800 shadow-xl overflow-hidden ${compact ? 'border-0 bg-transparent shadow-none' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      {!compact && (
        <div className="bg-gradient-to-r from-neutral-800 to-neutral-900 p-6 border-b border-neutral-700">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <IconBook className="text-cyan-400" size={24} />
                <h2 className="text-2xl font-bold text-white">{problem.title}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(
                    problem.difficulty
                  )}`}
                >
                  {problem.difficulty}
                </span>
                {problem.category && (
                  <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    <IconTag size={14} />
                    {problem.category}
                  </span>
                )}
                {problem.role && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    {problem.role}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-3 text-sm text-gray-400">
              <div className="flex items-center gap-1">
                <IconClock size={16} className="text-cyan-400" />
                <span>{problem.time_limit}ms</span>
              </div>
              <div className="flex items-center gap-1">
                <IconDatabase size={16} className="text-green-400" />
                <span>{Math.round(problem.memory_limit / 1024)}MB</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <div className={`p-6 space-y-8 ${compact ? 'px-0 py-2' : ''}`}>
        {/* Description */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <IconBook size={20} className="text-cyan-400" />
            Problem Description
          </h3>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
            {problem.description}
          </p>
        </div>

        {/* Input Format */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <IconArrowRight size={20} className="text-green-400" />
            Input Format
          </h3>
          <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-4">
            <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono">
              {problem.input_format}
            </pre>
          </div>
        </div>

        {/* Output Format */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <IconTerminal2 size={20} className="text-blue-400" />
            Output Format
          </h3>
          <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-4">
            <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono">
              {problem.output_format}
            </pre>
          </div>
        </div>

        {/* Constraints */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
            <IconAlertCircle size={20} className="text-yellow-400" />
            Constraints
          </h3>
          <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-4">
            <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono">
              {problem.constraints}
            </pre>
          </div>
        </div>

        {/* Sample Test Cases */}
        {(problem.public_test_cases || problem.publicTestCases) && (problem.public_test_cases || problem.publicTestCases).length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Sample Test Cases</h3>
            <div className="space-y-4">
              {(problem.public_test_cases || problem.publicTestCases)
                .map((testCase, idx) => (
                  <div
                    key={idx}
                    className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-cyan-400">
                        Example {idx + 1}
                      </span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-medium text-gray-400 mb-1 block">
                          Input:
                        </label>
                        <pre className="bg-black/30 rounded p-2 text-sm text-gray-300 font-mono overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                          {testCase.input}
                        </pre>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-400 mb-1 block">
                          Output:
                        </label>
                        <pre className="bg-black/30 rounded p-2 text-sm text-gray-300 font-mono overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
                          {testCase.expected_output}
                        </pre>
                      </div>
                      {testCase.explanation && (
                        <div>
                          <label className="text-xs font-medium text-gray-400 mb-1 block">
                            Explanation:
                          </label>
                          <p className="text-sm text-gray-400 leading-relaxed">
                            {testCase.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Hints (if available) */}
        {problem.hints && problem.hints.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <IconBulb size={20} className="text-yellow-400" />
              Hints
            </h3>
            <div className="space-y-2">
              {problem.hints.map((hint, idx) => (
                <div
                  key={idx}
                  className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-3"
                >
                  <p className="text-yellow-200 text-sm">
                    <span className="font-semibold">Hint {idx + 1}:</span> {hint}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </motion.div>
  );
};

export default ProblemDisplay;
