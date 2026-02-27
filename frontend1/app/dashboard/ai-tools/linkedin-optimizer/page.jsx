"use client";
import { useState } from "react";

import { motion, AnimatePresence } from "framer-motion";
import {
  IconBrandLinkedin,
  IconUpload,
  IconSparkles,
  IconCheck,
  IconX,
  IconAlertCircle,
  IconChevronDown,
  IconChevronUp,
  IconCopy,
  IconDownload,
  IconRefresh,
  IconUser,
  IconBriefcase,
  IconSchool,
  IconAward,
  IconBulb,
  IconTarget,
  IconTrendingUp,
  IconEdit,
} from "@tabler/icons-react";

function LinkedInOptimizer() {
  const [profileData, setProfileData] = useState({
    headline: "",
    about: "",
    experience: "",
    skills: "",
    education: "",
    targetRole: "",
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState("input");
  const [error, setError] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    headline: true,
    about: true,
    experience: true,
    skills: true,
  });

  const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;

  const handleInputChange = (field, value) => {
    setProfileData((prev) => ({ ...prev, [field]: value }));
  };

  const analyzeProfile = async () => {
    if (!profileData.headline.trim() && !profileData.about.trim()) {
      setError("Please provide at least a headline or about section");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setActiveTab("results");

    const prompt = `You are a LinkedIn profile optimization expert. Analyze the following LinkedIn profile and provide detailed suggestions to improve it for ${profileData.targetRole || "career advancement"}.

Current Profile:
- Headline: ${profileData.headline}
- About: ${profileData.about}
- Experience: ${profileData.experience}
- Skills: ${profileData.skills}
- Education: ${profileData.education}
- Target Role: ${profileData.targetRole}

Provide a comprehensive analysis in the following JSON format:
{
  "overallScore": <number 0-100>,
  "summary": "<brief summary of profile strengths and weaknesses>",
  "headline": {
    "score": <number 0-100>,
    "current": "<current headline>",
    "suggested": "<improved headline>",
    "reasoning": "<why this is better>"
  },
  "about": {
    "score": <number 0-100>,
    "suggestions": ["<suggestion 1>", "<suggestion 2>", "<suggestion 3>"],
    "improvedVersion": "<rewritten about section>"
  },
  "experience": {
    "score": <number 0-100>,
    "suggestions": ["<suggestion 1>", "<suggestion 2>"],
    "improvements": ["<specific improvement 1>", "<specific improvement 2>"]
  },
  "skills": {
    "score": <number 0-100>,
    "missingSkills": ["<skill 1>", "<skill 2>", "<skill 3>"],
    "skillsToHighlight": ["<skill 1>", "<skill 2>"],
    "skillsToRemove": ["<outdated skill 1>", "<outdated skill 2>"]
  },
  "keywords": {
    "missing": ["<keyword 1>", "<keyword 2>", "<keyword 3>"],
    "present": ["<keyword 1>", "<keyword 2>"]
  },
  "actionItems": ["<action 1>", "<action 2>", "<action 3>", "<action 4>", "<action 5>"]
}`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.7,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 8192,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`API request failed: ${response.statusText}`);
      }

      const data = await response.json();
      const analysisText = data.candidates[0].content.parts[0].text;

      // Extract JSON from markdown code blocks if present
      let jsonText = analysisText;
      const jsonMatch = analysisText.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        jsonText = jsonMatch[1];
      }

      const analysis = JSON.parse(jsonText);
      setResults(analysis);
    } catch (err) {
      setError("Failed to analyze profile: " + err.message);
      setActiveTab("input");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const resetAnalysis = () => {
    setResults(null);
    setActiveTab("input");
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const scoreVariants = {
    hidden: { scale: 0 },
    visible: {
      scale: 1,
      transition: { type: "spring", stiffness: 200, damping: 15 },
    },
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return "from-green-500/20 to-green-600/20";
    if (score >= 60) return "from-yellow-500/20 to-yellow-600/20";
    return "from-red-500/20 to-red-600/20";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 via-neutral-900 to-neutral-950 pb-16">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute w-full h-full">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-blue-500/5"
              style={{
                width: Math.random() * 300 + 100,
                height: Math.random() * 300 + 100,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                x: [0, Math.random() * 50 - 25],
                y: [0, Math.random() * 50 - 25],
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            />
          ))}
        </div>
      </div>

      {/* Header */}
      <motion.div
        className="bg-gradient-to-r from-neutral-800/90 to-neutral-900/90 backdrop-blur-sm text-white p-10 shadow-2xl"
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <motion.div
              className="p-3 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl shadow-lg"
              animate={{ rotate: [0, 5, -5, 5, 0] }}
              transition={{ duration: 5, repeat: Infinity }}
            >
              <img src="/logo.png" alt="Kyorime Logo" className="w-12 h-12 object-contain" />
            </motion.div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-blue-300 bg-clip-text text-transparent">
                LinkedIn Profile Optimizer
              </h1>
              <p className="text-gray-300 mt-2">
                Enhance your LinkedIn profile with AI-powered suggestions
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab("input")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === "input"
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30"
              : "bg-neutral-800/50 text-gray-400 hover:bg-neutral-800"
              }`}
          >
            <IconEdit size={20} />
            Profile Input
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => results && setActiveTab("results")}
            disabled={!results}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${activeTab === "results"
              ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30"
              : results
                ? "bg-neutral-800/50 text-gray-400 hover:bg-neutral-800"
                : "bg-neutral-800/30 text-gray-600 cursor-not-allowed"
              }`}
          >
            <IconSparkles size={20} />
            Optimization Results
          </motion.button>
        </div>

        {/* Error Alert */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6 flex items-center gap-3"
            >
              <IconAlertCircle className="text-red-400" size={24} />
              <p className="text-red-400">{error}</p>
              <button
                onClick={() => setError(null)}
                className="ml-auto text-red-400 hover:text-red-300"
              >
                <IconX size={20} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Tab */}
        {activeTab === "input" && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {/* Target Role */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl p-6 border border-neutral-700/50"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconTarget className="text-blue-400" size={24} />
                <h2 className="text-xl font-semibold text-white">
                  Target Role (Optional)
                </h2>
              </div>
              <input
                type="text"
                value={profileData.targetRole}
                onChange={(e) => handleInputChange("targetRole", e.target.value)}
                placeholder="e.g., Senior Software Engineer, Product Manager"
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </motion.div>

            {/* Headline */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl p-6 border border-neutral-700/50"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconUser className="text-blue-400" size={24} />
                <h2 className="text-xl font-semibold text-white">Headline</h2>
              </div>
              <input
                type="text"
                value={profileData.headline}
                onChange={(e) => handleInputChange("headline", e.target.value)}
                placeholder="Your current LinkedIn headline"
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-sm text-gray-400 mt-2">
                Current: {profileData.headline.length}/220 characters
              </p>
            </motion.div>

            {/* About Section */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl p-6 border border-neutral-700/50"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconBulb className="text-blue-400" size={24} />
                <h2 className="text-xl font-semibold text-white">About Section</h2>
              </div>
              <textarea
                value={profileData.about}
                onChange={(e) => handleInputChange("about", e.target.value)}
                placeholder="Your current about/summary section"
                rows={6}
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <p className="text-sm text-gray-400 mt-2">
                Current: {profileData.about.length}/2600 characters
              </p>
            </motion.div>

            {/* Experience */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl p-6 border border-neutral-700/50"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconBriefcase className="text-blue-400" size={24} />
                <h2 className="text-xl font-semibold text-white">Experience</h2>
              </div>
              <textarea
                value={profileData.experience}
                onChange={(e) => handleInputChange("experience", e.target.value)}
                placeholder="List your work experience (job titles, companies, key achievements)"
                rows={6}
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </motion.div>

            {/* Skills */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl p-6 border border-neutral-700/50"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconAward className="text-blue-400" size={24} />
                <h2 className="text-xl font-semibold text-white">Skills</h2>
              </div>
              <textarea
                value={profileData.skills}
                onChange={(e) => handleInputChange("skills", e.target.value)}
                placeholder="List your skills (comma-separated or line-by-line)"
                rows={4}
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </motion.div>

            {/* Education */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl p-6 border border-neutral-700/50"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconSchool className="text-blue-400" size={24} />
                <h2 className="text-xl font-semibold text-white">Education</h2>
              </div>
              <textarea
                value={profileData.education}
                onChange={(e) => handleInputChange("education", e.target.value)}
                placeholder="Your education history (degrees, institutions, certifications)"
                rows={4}
                className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </motion.div>

            {/* Analyze Button */}
            <motion.button
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={analyzeProfile}
              disabled={isAnalyzing}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-4 rounded-xl font-semibold text-lg shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <motion.img
                    src="/logo.png"
                    alt="Loading..."
                    className="w-6 h-6 object-contain"
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.7, 1, 0.7]
                    }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  Analyzing Profile...
                </>
              ) : (
                <>
                  <IconSparkles size={24} />
                  Optimize My Profile
                </>
              )}
            </motion.button>
          </motion.div>
        )}

        {/* Results Tab */}
        {activeTab === "results" && results && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {/* Overall Score */}
            <motion.div
              variants={itemVariants}
              className={`bg-gradient-to-br ${getScoreBgColor(
                results.overallScore
              )} backdrop-blur-sm rounded-2xl p-8 border border-neutral-700/50`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    Profile Score
                  </h2>
                  <p className="text-gray-300">{results.summary}</p>
                </div>
                <motion.div
                  variants={scoreVariants}
                  className={`text-6xl font-bold ${getScoreColor(
                    results.overallScore
                  )}`}
                >
                  {results.overallScore}
                  <span className="text-2xl">/100</span>
                </motion.div>
              </div>
            </motion.div>

            {/* Headline Optimization */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl border border-neutral-700/50 overflow-hidden"
            >
              <button
                onClick={() => toggleSection("headline")}
                className="w-full p-6 flex items-center justify-between hover:bg-neutral-800/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <IconUser className="text-blue-400" size={24} />
                  <h3 className="text-xl font-semibold text-white">
                    Headline Optimization
                  </h3>
                  <span
                    className={`text-lg font-bold ${getScoreColor(
                      results.headline.score
                    )}`}
                  >
                    {results.headline.score}/100
                  </span>
                </div>
                {expandedSections.headline ? (
                  <IconChevronUp className="text-gray-400" />
                ) : (
                  <IconChevronDown className="text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {expandedSections.headline && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-6 space-y-4"
                  >
                    <div className="bg-neutral-900/50 rounded-xl p-4">
                      <p className="text-sm text-gray-400 mb-2">Current:</p>
                      <p className="text-white">{results.headline.current}</p>
                    </div>
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-green-400 font-semibold">
                          Suggested:
                        </p>
                        <button
                          onClick={() =>
                            copyToClipboard(results.headline.suggested)
                          }
                          className="text-green-400 hover:text-green-300"
                        >
                          <IconCopy size={18} />
                        </button>
                      </div>
                      <p className="text-white mb-3">
                        {results.headline.suggested}
                      </p>
                      <p className="text-sm text-gray-300">
                        <span className="font-semibold">Why: </span>
                        {results.headline.reasoning}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* About Section Optimization */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl border border-neutral-700/50 overflow-hidden"
            >
              <button
                onClick={() => toggleSection("about")}
                className="w-full p-6 flex items-center justify-between hover:bg-neutral-800/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <IconBulb className="text-blue-400" size={24} />
                  <h3 className="text-xl font-semibold text-white">
                    About Section
                  </h3>
                  <span
                    className={`text-lg font-bold ${getScoreColor(
                      results.about.score
                    )}`}
                  >
                    {results.about.score}/100
                  </span>
                </div>
                {expandedSections.about ? (
                  <IconChevronUp className="text-gray-400" />
                ) : (
                  <IconChevronDown className="text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {expandedSections.about && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-6 space-y-4"
                  >
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-blue-400">
                        Suggestions:
                      </p>
                      <ul className="space-y-2">
                        {results.about.suggestions.map((suggestion, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-gray-300"
                          >
                            <IconCheck
                              className="text-green-400 mt-1 flex-shrink-0"
                              size={16}
                            />
                            <span>{suggestion}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-green-400 font-semibold">
                          Improved Version:
                        </p>
                        <button
                          onClick={() =>
                            copyToClipboard(results.about.improvedVersion)
                          }
                          className="text-green-400 hover:text-green-300"
                        >
                          <IconCopy size={18} />
                        </button>
                      </div>
                      <p className="text-white whitespace-pre-wrap">
                        {results.about.improvedVersion}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Experience Optimization */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl border border-neutral-700/50 overflow-hidden"
            >
              <button
                onClick={() => toggleSection("experience")}
                className="w-full p-6 flex items-center justify-between hover:bg-neutral-800/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <IconBriefcase className="text-blue-400" size={24} />
                  <h3 className="text-xl font-semibold text-white">
                    Experience Section
                  </h3>
                  <span
                    className={`text-lg font-bold ${getScoreColor(
                      results.experience.score
                    )}`}
                  >
                    {results.experience.score}/100
                  </span>
                </div>
                {expandedSections.experience ? (
                  <IconChevronUp className="text-gray-400" />
                ) : (
                  <IconChevronDown className="text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {expandedSections.experience && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-6 space-y-4"
                  >
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-blue-400">
                        General Suggestions:
                      </p>
                      <ul className="space-y-2">
                        {results.experience.suggestions.map(
                          (suggestion, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2 text-gray-300"
                            >
                              <IconCheck
                                className="text-green-400 mt-1 flex-shrink-0"
                                size={16}
                              />
                              <span>{suggestion}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-blue-400">
                        Specific Improvements:
                      </p>
                      <ul className="space-y-2">
                        {results.experience.improvements.map(
                          (improvement, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-2 text-gray-300 bg-neutral-900/50 rounded-lg p-3"
                            >
                              <IconTrendingUp
                                className="text-blue-400 mt-1 flex-shrink-0"
                                size={16}
                              />
                              <span>{improvement}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Skills Optimization */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl border border-neutral-700/50 overflow-hidden"
            >
              <button
                onClick={() => toggleSection("skills")}
                className="w-full p-6 flex items-center justify-between hover:bg-neutral-800/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <IconAward className="text-blue-400" size={24} />
                  <h3 className="text-xl font-semibold text-white">
                    Skills Analysis
                  </h3>
                  <span
                    className={`text-lg font-bold ${getScoreColor(
                      results.skills.score
                    )}`}
                  >
                    {results.skills.score}/100
                  </span>
                </div>
                {expandedSections.skills ? (
                  <IconChevronUp className="text-gray-400" />
                ) : (
                  <IconChevronDown className="text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {expandedSections.skills && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-6 pb-6 space-y-4"
                  >
                    {results.skills.missingSkills.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-yellow-400 mb-2">
                          Skills to Add:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {results.skills.missingSkills.map((skill, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 rounded-full text-sm"
                            >
                              + {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {results.skills.skillsToHighlight.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-green-400 mb-2">
                          Skills to Highlight:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {results.skills.skillsToHighlight.map(
                            (skill, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-green-500/20 border border-green-500/30 text-green-400 rounded-full text-sm"
                              >
                                ★ {skill}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    )}
                    {results.skills.skillsToRemove.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-red-400 mb-2">
                          Outdated Skills to Consider Removing:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {results.skills.skillsToRemove.map((skill, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-red-500/20 border border-red-500/30 text-red-400 rounded-full text-sm"
                            >
                              × {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Keywords */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-neutral-800/50 to-neutral-900/50 backdrop-blur-sm rounded-2xl p-6 border border-neutral-700/50"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconTarget className="text-blue-400" size={24} />
                <h3 className="text-xl font-semibold text-white">
                  Keyword Analysis
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-red-400 mb-2">
                    Missing Keywords:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {results.keywords.missing.map((keyword, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg text-sm"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-green-400 mb-2">
                    Present Keywords:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {results.keywords.present.map((keyword, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-green-500/20 border border-green-500/30 text-green-400 rounded-lg text-sm"
                      >
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Action Items */}
            <motion.div
              variants={itemVariants}
              className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/30"
            >
              <div className="flex items-center gap-3 mb-4">
                <IconSparkles className="text-blue-400" size={24} />
                <h3 className="text-xl font-semibold text-white">
                  Priority Action Items
                </h3>
              </div>
              <ul className="space-y-3">
                {results.actionItems.map((action, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 bg-neutral-900/50 rounded-lg p-3"
                  >
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <span className="text-gray-300">{action}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              variants={itemVariants}
              className="flex gap-4"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={resetAnalysis}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                <IconRefresh size={20} />
                Analyze Again
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => window.print()}
                className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              >
                <IconDownload size={20} />
                Save Results
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default LinkedInOptimizer;

