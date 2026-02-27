import React from "react";
import { motion } from "framer-motion";
import {
  IconArrowLeft,
  IconSparkles,
  IconTarget,
  IconTrophy,
  IconFlag,
  IconQuestionMark,
  IconClock,
  IconCheck,
  IconArrowRight,
} from "@tabler/icons-react";

const QuizPreview = ({ quizInfo, questions = [], onBack, onStartQuiz }) => {
  // Ensure questions is always an array
  const questionCount = questions?.length || 0;
  const timeLimit = Math.ceil(questionCount * 2);

  return (
    <motion.div
      className="fixed inset-0 bg-neutral-950 z-[9999] flex flex-col overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Enhanced Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-neutral-800 via-neutral-900 to-neutral-800 p-6 border-b border-cyan-500/30 shadow-lg relative overflow-hidden">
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

        <div className="flex items-center relative z-10">
          <motion.button
            onClick={onBack}
            whileHover={{ scale: 1.1, x: -5 }}
            whileTap={{ scale: 0.9 }}
            className="mr-4 text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-neutral-700"
          >
            <IconArrowLeft size={24} />
          </motion.button>
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center mr-3">
              <IconSparkles size={24} className="text-cyan-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {quizInfo.quizTool?.name || "Quiz"}
              </h2>
              <p className="text-gray-400 text-sm">{quizInfo.quizTool?.category || "Practice"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 p-8 overflow-auto bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 rounded-2xl border border-cyan-500/30 shadow-2xl p-8 relative overflow-hidden">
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
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-3xl font-bold text-white flex items-center">
                  <IconTarget size={32} className="mr-3 text-cyan-400" />
                  Quiz Information
                </h3>
                <motion.div
                  className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/30 rounded-lg"
                  animate={{
                    boxShadow: [
                      "0 0 0 0 rgba(6, 182, 212, 0.4)",
                      "0 0 0 10px rgba(6, 182, 212, 0)",
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <span className="text-cyan-400 font-bold">Ready to Start!</span>
                </motion.div>
              </div>

              {/* Info Grid with enhanced design */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-4"
                >
                  <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconTarget size={16} className="mr-2" />
                      Quiz Type
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {quizInfo.quizTool?.name || "Standard Quiz"}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconSparkles size={16} className="mr-2" />
                      Topic
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {quizInfo.topic}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconTrophy size={16} className="mr-2" />
                      Difficulty Level
                    </p>
                    <span
                      className={`inline-block px-4 py-2 rounded-full text-base font-bold ${quizInfo.difficulty === "Easy"
                        ? "bg-green-500/20 text-green-400 border border-green-500/50"
                        : quizInfo.difficulty === "Medium"
                          ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/50"
                          : "bg-red-500/20 text-red-400 border border-red-500/50"
                        }`}
                    >
                      {quizInfo.difficulty}
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-4"
                >
                  <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconFlag size={16} className="mr-2" />
                      Category
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {quizInfo.quizTool?.category || "General"}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconQuestionMark size={16} className="mr-2" />
                      Number of Questions
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {questionCount}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-cyan-500/10 to-teal-500/10 border border-cyan-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconClock size={16} className="mr-2" />
                      Time Limit
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {timeLimit} minutes
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* Instructions Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-neutral-800/50 rounded-xl p-6 mb-8 border border-neutral-700"
              >
                <h4 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <IconCheck size={22} className="mr-2 text-cyan-400" />
                  Instructions
                </h4>
                <ul className="space-y-3">
                  {[
                    "Each question has only one correct answer.",
                    "You can review and change your answers before submitting.",
                    "The quiz will automatically submit when the time runs out.",
                    "No negative marking for wrong answers.",
                  ].map((instruction, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + idx * 0.1 }}
                      className="flex items-start"
                    >
                      <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                        <IconCheck size={14} className="text-cyan-400" />
                      </div>
                      <span className="text-gray-300 leading-relaxed">
                        {instruction}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              {/* Start Button */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, type: "spring" }}
                className="flex justify-center"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onStartQuiz}
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-12 py-4 rounded-xl font-bold text-xl flex items-center shadow-2xl shadow-cyan-500/50"
                >
                  <IconSparkles className="mr-3" size={24} />
                  Start Quiz
                  <IconArrowRight className="ml-3" size={24} />
                </motion.button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QuizPreview;
