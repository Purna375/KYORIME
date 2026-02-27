/**
 * Role and Problem Generator Component
 * 
 * Allows users to select job role and difficulty, then generate AI-powered problems
 */

"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  IconBriefcase,
  IconTrophy,
  IconChartBar,
  IconCode,
  IconLoader2,
  IconSparkles,
} from "@tabler/icons-react";
import codingPracticeAPI from "@/lib/codingPracticeAPI";

const ProblemGenerator = ({ onProblemGenerated }) => {
  const [role, setRole] = useState("");
  const [competitionType, setCompetitionType] = useState("General");
  const [difficulty, setDifficulty] = useState("Medium");
  const [category, setCategory] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  // Predefined roles
  const roles = [
    "Backend Developer",
    "Frontend Developer",
    "Full Stack Developer",
    "Data Analyst",
    "Data Scientist",
    "DevOps Engineer",
    "Machine Learning Engineer",
    "Software Engineer",
  ];

  const competitions = ["General", "CodeVita", "TCS NQT", "Amazon Hiring", "Google Coding Challenge"];

  const difficulties = ["Easy", "Medium", "Hard"];

  const categories = [
    "Arrays",
    "Strings",
    "Dynamic Programming",
    "Graphs",
    "Trees",
    "Hash Tables",
    "Sorting",
    "Searching",
    "Design",
    "Math",
  ];

  const handleGenerate = async () => {
    if (!role) {
      setError("Please select a job role");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const result = await codingPracticeAPI.generateProblem({
        role,
        competitionType,
        difficulty,
        category: category || null,
      });

      console.log("Problem generation result:", result);

      if (result.success) {
        onProblemGenerated(result.problem);
      } else {
        setError(result.error || "Failed to generate problem. Please try again.");
      }
    } catch (err) {
      console.error("Problem generation error:", err);
      setError(err.response?.data?.error || "Failed to generate problem. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div
      className="bg-gradient-to-br from-neutral-800/80 to-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700 p-8 shadow-2xl"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-cyan-500/20 rounded-lg">
          <IconSparkles className="text-cyan-400" size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Generate Custom Problem</h2>
          <p className="text-gray-400 text-sm">AI-powered, role-specific coding challenges</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Role Selection */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
            <IconBriefcase size={18} className="text-cyan-400" />
            Job Role *
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
          >
            <option value="">Select a role</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Competition Type */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
            <IconTrophy size={18} className="text-yellow-400" />
            Competition Type
          </label>
          <select
            value={competitionType}
            onChange={(e) => setCompetitionType(e.target.value)}
            className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
          >
            {competitions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty and Category */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
              <IconChartBar size={18} className="text-green-400" />
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
            >
              {difficulties.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
              <IconCode size={18} className="text-purple-400" />
              Category (Optional)
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
            >
              <option value="">Any</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            className="bg-red-500/10 border border-red-500/30 rounded-lg p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-red-400 text-sm">{error}</p>
          </motion.div>
        )}

        {/* Generate Button */}
        <motion.button
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold py-4 rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all ${
            isGenerating ? "opacity-50 cursor-not-allowed" : "hover:shadow-xl hover:scale-[1.02]"
          }`}
          whileTap={{ scale: isGenerating ? 1 : 0.98 }}
        >
          {isGenerating ? (
            <>
              <IconLoader2 className="animate-spin" size={20} />
              Generating Problem...
            </>
          ) : (
            <>
              <IconSparkles size={20} />
              Generate Problem with AI
            </>
          )}
        </motion.button>

        {isGenerating && (
          <motion.p
            className="text-center text-gray-400 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            AI is crafting a custom problem for {role}...
          </motion.p>
        )}
      </div>
    </motion.div>
  );
};

export default ProblemGenerator;
