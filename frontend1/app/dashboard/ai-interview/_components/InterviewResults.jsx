"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  IconTrophy,
  IconClock,
  IconMessageCircle,
  IconVideo,
  IconDownload,
  IconShare,
  IconHome,
  IconRefresh,
  IconCheck,
  IconX,
  IconAlertCircle,
} from "@tabler/icons-react";
import AlertDialog from "@/components/ui/AlertDialog";
import { useState } from "react";

const InterviewResults = ({ results, onClose, onRetry }) => {
  console.log('[InterviewResults] Received results:', results);

  const {
    duration = 0,
    questionsAnswered = 0,
    totalQuestions = 0,
    recordedChunks = [],
    overallScore = 0,
    communicationScore = 0,
    technicalScore = 0,
    confidenceScore = 0,
    report = {
      keyHighlights: [],
      recommendations: [],
      summary: 'Interview completed successfully!'
    }
  } = results || {};

  console.log('[InterviewResults] Extracted scores:', {
    overallScore,
    communicationScore,
    technicalScore,
    confidenceScore
  });

  const [alertConfig, setAlertConfig] = useState({ isOpen: false });

  // Use real AI-generated metrics from backend
  const metrics = {
    overallScore,
    communicationScore,
    technicalScore,
    confidenceScore,
    areas: {
      strengths: report.keyHighlights || ['Completed the interview'],
      improvements: report.recommendations || ['Keep practicing'],
    },
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const downloadRecording = () => {
    if (recordedChunks && recordedChunks.length > 0) {
      const blob = new Blob(recordedChunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `interview-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const isIncomplete = questionsAnswered === 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 to-neutral-950 py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-5xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className={`inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br ${isIncomplete ? 'from-orange-500 to-red-600' : 'from-cyan-500 to-blue-600'} rounded-full mb-6`}
          >
            {isIncomplete ? <IconAlertCircle className="text-white" size={48} /> : <IconTrophy className="text-white" size={48} />}
          </motion.div>
          <h1 className="text-4xl font-bold text-white mb-2">
            {isIncomplete ? "Interview Incomplete" : "Interview Completed!"}
          </h1>
          <p className="text-neutral-400 text-lg">
            {isIncomplete ? "No responses were recorded for this session." : "Great job! Here's your performance summary"}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border border-cyan-500/20 rounded-2xl p-6"
          >
            <IconClock className="text-cyan-400 mb-3" size={32} />
            <div className="text-3xl font-bold text-white mb-1">
              {formatTime(duration)}
            </div>
            <div className="text-neutral-400 text-sm">Duration</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border border-green-500/20 rounded-2xl p-6"
          >
            <IconMessageCircle className="text-green-400 mb-3" size={32} />
            <div className="text-3xl font-bold text-white mb-1">
              {questionsAnswered}/{totalQuestions}
            </div>
            <div className="text-neutral-400 text-sm">Questions Answered</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border border-purple-500/20 rounded-2xl p-6"
          >
            <IconTrophy className="text-purple-400 mb-3" size={32} />
            <div className="text-3xl font-bold text-white mb-1">
              {metrics.overallScore}%
            </div>
            <div className="text-neutral-400 text-sm">Overall Score</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-orange-900/20 to-red-900/20 border border-orange-500/20 rounded-2xl p-6"
          >
            <IconVideo className="text-orange-400 mb-3" size={32} />
            <div className="text-3xl font-bold text-white mb-1">
              {recordedChunks?.length || 0}
            </div>
            <div className="text-neutral-400 text-sm">Recording Chunks</div>
          </motion.div>
        </div>

        {/* Performance Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-neutral-900/50 border border-cyan-500/20 rounded-2xl p-8 mb-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6">
            Performance Breakdown
          </h2>

          <div className="space-y-6">
            {/* Communication */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-white font-medium">Communication</span>
                <span className="text-cyan-400 font-bold">
                  {metrics.communicationScore}%
                </span>
              </div>
              <div className="h-3 bg-neutral-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${metrics.communicationScore}%` }}
                  transition={{ delay: 0.6, duration: 1 }}
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
                />
              </div>
            </div>

            {/* Technical */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-white font-medium">Technical Knowledge</span>
                <span className="text-green-400 font-bold">
                  {metrics.technicalScore}%
                </span>
              </div>
              <div className="h-3 bg-neutral-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${metrics.technicalScore}%` }}
                  transition={{ delay: 0.7, duration: 1 }}
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                />
              </div>
            </div>

            {/* Confidence */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-white font-medium">Confidence</span>
                <span className="text-purple-400 font-bold">
                  {metrics.confidenceScore}%
                </span>
              </div>
              <div className="h-3 bg-neutral-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${metrics.confidenceScore}%` }}
                  transition={{ delay: 0.8, duration: 1 }}
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-600"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Strengths & Improvements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Strengths */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.9 }}
            className="bg-gradient-to-br from-green-900/10 to-emerald-900/10 border border-green-500/20 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <IconCheck className="text-green-400" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white">Strengths</h3>
            </div>
            <ul className="space-y-3">
              {metrics.areas.strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-3">
                  <IconCheck className="text-green-400 flex-shrink-0 mt-0.5" size={20} />
                  <span className="text-neutral-300">{strength}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Improvements */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 }}
            className="bg-gradient-to-br from-orange-900/10 to-red-900/10 border border-orange-500/20 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <IconAlertCircle className="text-orange-400" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white">Areas to Improve</h3>
            </div>
            <ul className="space-y-3">
              {metrics.areas.improvements.map((improvement, index) => (
                <li key={index} className="flex items-start gap-3">
                  <IconAlertCircle
                    className="text-orange-400 flex-shrink-0 mt-0.5"
                    size={20}
                  />
                  <span className="text-neutral-300">{improvement}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="flex flex-wrap gap-4 justify-center"
        >
          <button
            onClick={downloadRecording}
            disabled={!recordedChunks || recordedChunks.length === 0}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:from-neutral-700 disabled:to-neutral-700 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all shadow-lg shadow-cyan-500/20"
          >
            <IconDownload size={20} />
            Download Recording
          </button>

          <button
            onClick={() => setAlertConfig({
              isOpen: true,
              title: "Coming Soon",
              message: "Share functionality is currently under development.",
              type: "info"
            })}
            className="flex items-center gap-2 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-medium transition-all border border-neutral-700"
          >
            <IconShare size={20} />
            Share Results
          </button>

          <button
            onClick={onRetry}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-green-500/20"
          >
            <IconRefresh size={20} />
            Try Another Interview
          </button>

          <button
            onClick={onClose}
            className="flex items-center gap-2 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-medium transition-all border border-neutral-700"
          >
            <IconHome size={20} />
            Back to Dashboard
          </button>
        </motion.div>
      </motion.div>

      <AlertDialog
        {...alertConfig}
        onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default InterviewResults;
