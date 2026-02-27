"use client";

import React, { useState, useEffect } from "react";

import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  IconArrowRight,
  IconLoader2,
  IconSearch,
  IconLayoutGrid,
  IconLayoutList,
  IconCode,
  IconTerminal2,
  IconCpu,
  IconRocket,
  IconPlus,
  IconArrowLeft,
  IconX,
  IconTrash,
  IconRotateClockwise,
  IconEye,
  IconTrophy,
  IconCheck,
} from "@tabler/icons-react";
import ProblemGenerator from "@/components/CodingPractice/ProblemGenerator";
import ProblemDisplay from "@/components/CodingPractice/ProblemDisplay";
import CodeEditor from "@/components/CodingPractice/CodeEditor";
import TestResults from "@/components/CodingPractice/TestResults";
import FeedbackPanel from "@/components/CodingPractice/FeedbackPanel";
import Link from "next/link";
import codingPracticeAPI from "@/lib/codingPracticeAPI";
import AlertDialog from "@/components/ui/AlertDialog";

import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

function CodingPractice() {
  const router = useRouter();
  const { user } = useAuth();
  // UI State
  const [viewMode, setViewMode] = useState("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Workflow State
  const [currentView, setCurrentView] = useState("browse"); // browse, generate
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [problems, setProblems] = useState([]);
  const [progress, setProgress] = useState(null);
  const [isLoadingProblems, setIsLoadingProblems] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false });

  // Animation values
  const pulseValue = useMotionValue(0);

  useEffect(() => {
    setMounted(true);
    loadData();
  }, []);

  useEffect(() => {
    const pulseAnimation = () => {
      pulseValue.set(0);
      setTimeout(() => {
        pulseValue.set(1);
      }, 100);
    };

    const pulseInterval = setInterval(pulseAnimation, 3000);
    pulseAnimation();

    return () => clearInterval(pulseInterval);
  }, []);

  // Load existing problems and progress
  const loadData = async () => {
    setIsLoadingProblems(true);
    try {
      const [problemsRes, progressRes] = await Promise.all([
        codingPracticeAPI.getProblems({ limit: 50, mine: true }),
        codingPracticeAPI.getProgress()
      ]);

      if (problemsRes.success) {
        setProblems(problemsRes.problems);
      }
      if (progressRes.success) {
        setProgress(progressRes.progress);
      }
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setIsLoadingProblems(false);
    }
  };

  const loadProblems = async () => {
    // Helper to reload just problems (e.g. after generate)
    const result = await codingPracticeAPI.getProblems({ limit: 50, mine: true });
    if (result.success) setProblems(result.problems);
  };

  // Handle problem generation
  const handleProblemGenerated = (problem) => {
    // Navigate to the new solve page
    router.push(`/dashboard/coding-practice/${problem.problem_id || problem.id}`);
  };

  // Handle problem selection from browse
  const handleProblemSelect = (problemId) => {
    router.push(`/dashboard/coding-practice/${problemId}`);
  };

  // Handle code submission completion
  const handleSubmissionComplete = (result) => {
    setSubmission(result.submission);
  };

  // Reset to browse mode
  const handleBackToBrowse = () => {
    setCurrentView("browse");
    setSelectedProblem(null);
    setSubmission(null);
    loadData();
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const textReveal = {
    hidden: { opacity: 0, y: 100 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 50,
        damping: 20,
      },
    },
  };

  const letterAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.08,
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    }),
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
    hover: {
      scale: 1.02,
      boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10,
      },
    },
  };

  const buttonVariants = {
    rest: { scale: 1 },
    hover: { scale: 1.05 },
    tap: { scale: 0.95 },
  };

  const text = "Coding Practice";

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case "easy": return "text-green-400 bg-green-500/10 border-green-500/20";
      case "medium": return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
      case "hard": return "text-red-400 bg-red-500/10 border-red-500/20";
      default: return "text-gray-400 bg-gray-500/10 border-gray-500/20";
    }
  };

  const [activeTab, setActiveTab] = useState("challenges"); // challenges, history

  // Handle Delete 
  const handleDelete = (e, problem, type) => {
    e.stopPropagation();

    if (type === 'history') {
      setAlertConfig({
        isOpen: true,
        title: "Delete History",
        message: "Caution: Deleting this history will remove your score and may lower your Job Readiness Score. Are you sure?",
        type: "warning",
        confirmText: "Delete Forever",
        onConfirm: async () => {
          try {
            await codingPracticeAPI.deleteProblemHistory(problem.problem_id);
            loadData();
          } catch (err) {
            console.error("Failed to delete history:", err);
            setAlertConfig({
              isOpen: true,
              title: "Error",
              message: "Failed to delete history item.",
              type: "error"
            });
          }
        }
      });
    } else {
      // Deleting a generated challenge
      setAlertConfig({
        isOpen: true,
        title: "Remove Challenge",
        message: "Are you sure you want to remove this challenge from your list?",
        type: "warning",
        confirmText: "Remove",
        onConfirm: async () => {
          try {
            await codingPracticeAPI.deleteProblem(problem.problem_id);
            loadData();
          } catch (err) {
            console.error("Failed to delete problem:", err);
            setAlertConfig({
              isOpen: true,
              title: "Error",
              message: "Failed to delete problem.",
              type: "error"
            });
          }
        }
      });
    }
  };

  // Handle View Previous Result
  const handleViewResult = (e, problem) => {
    e.stopPropagation();
    router.push(`/dashboard/coding-practice/${problem.problem_id}?view=result`);
  };

  const handleRetake = (e, problem) => {
    e.stopPropagation();
    // Navigate to solve page (fresh start)
    router.push(`/dashboard/coding-practice/${problem.problem_id}`);
  };

  // Handle Final Submit for AI Feedback
  const handleFinalSubmit = async () => {
    if (!submission) return;

    // Transition to Result view immediately
    // The FeedbackPanel inside Result view will verify/fetch feedback
    setCurrentView("result");

    // Refresh problem list to update "Your Challenges" vs "Previous Attempts"
    loadData();
  };

  // Render different views based on currentView state
  const renderContent = () => {
    if (currentView === "generate") {
      return (
        <div className="max-w-4xl mx-auto">
          <motion.button
            onClick={handleBackToBrowse}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
            whileHover={{ x: -5 }}
          >
            <IconArrowLeft size={20} />
            Back to Browse
          </motion.button>
          <ProblemGenerator onProblemGenerated={handleProblemGenerated} />
        </div>
      );
    }

    // Shared layout for Solve and Result views - REMOVED, now handled by separate page
    // if ((currentView === "solve" || currentView === "result") && selectedProblem) { ... }

    // Default: Browse problems

    // Filter problems
    const filteredProblems = problems.filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase());

      // If user is authenticated, ensure it's their problem
      // (Safety filter in case backend returns all problems)
      const isMine = !user || p.user_id === user.id || p.created_by === user.id || p.is_mine === true;

      return matchesSearch && isMine;
    });

    const activeProblems = filteredProblems.filter(p => !p.attempted);
    const pastProblems = filteredProblems.filter(p => p.attempted);

    return (
      <>
        {/* Job Readiness Status (Combined Header & Stats)
        {progress && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >

          </motion.div>
        )} */}

        {/* Tab Switcher & Actions */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          {/* Tabs */}
          <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-800">
            <button
              onClick={() => setActiveTab('challenges')}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'challenges'
                ? 'bg-neutral-800 text-cyan-400 shadow-sm'
                : 'text-gray-400 hover:text-white'
                }`}
            >
              Your Challenges
              <span className="ml-2 px-1.5 py-0.5 bg-neutral-700 rounded text-xs text-gray-300">
                {activeProblems.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'history'
                ? 'bg-neutral-800 text-cyan-400 shadow-sm'
                : 'text-gray-400 hover:text-white'
                }`}
            >
              Previous Attempts
              <span className="ml-2 px-1.5 py-0.5 bg-neutral-700 rounded text-xs text-gray-300">
                {pastProblems.length}
              </span>
            </button>
          </div>

          {/* Action Buttons */}
          <motion.button
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg hover:shadow-cyan-500/20"
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            onClick={() => setCurrentView("generate")}
          >
            <IconPlus size={18} />
            <span>Generate New</span>
          </motion.button>
        </div>

        {/* Content Flow */}
        {isLoadingProblems ? (
          <div className="flex flex-col items-center justify-center py-20">
            <motion.div
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            >
              <img src="/logo.png" alt="Loading..." className="w-12 h-12 object-contain" />
            </motion.div>
          </div>
        ) : (
          <div className="min-h-[300px]">

            {/* 1. Your Challenges (Active) */}
            {activeTab === 'challenges' && (
              activeProblems.length > 0 ? (
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {activeProblems.map((practice) => (
                    <Link
                      key={practice.id || practice.problem_id}
                      href={`/dashboard/coding-practice/${practice.problem_id}`}
                      className="contents"
                    >
                      <motion.div
                        className="bg-neutral-900/50 backdrop-blur-sm rounded-xl border border-neutral-800 overflow-hidden hover:border-cyan-500/30 transition-all cursor-pointer group relative h-full flex flex-col"
                        variants={itemVariants}
                        whileHover="hover"
                      >
                        <div className="p-6 flex-1">
                          <div className="flex justify-between items-start mb-3">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-neutral-800 rounded-lg text-cyan-400 group-hover:bg-cyan-500/20 group-hover:text-cyan-300 transition-colors">
                                <IconCode size={20} />
                              </div>
                              <div>
                                <h3 className="text-lg font-semibold text-white group-hover:text-cyan-400 transition-colors">
                                  {practice.title}
                                </h3>
                                <p className="text-sm text-gray-400">{practice.category}</p>
                              </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(practice.difficulty)}`}>
                              {practice.difficulty}
                            </span>
                          </div>

                          <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                            {practice.description}
                          </p>

                          <div className="mt-auto pt-4 border-t border-neutral-800 flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                              {practice.role ? `Role: ${practice.role}` : 'General Practice'}
                            </div>
                            <span className="text-cyan-400 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                              Start Challenge <IconArrowRight size={14} />
                            </span>
                          </div>

                          {/* Delete Action (Top Right on Hover) */}
                          <button
                            onClick={(e) => handleDelete(e, practice, 'active')}
                            className="absolute top-4 right-4 p-2 bg-neutral-800 rounded-lg text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-400 transition-all z-20"
                            title="Remove Challenge"
                          >
                            <IconTrash size={16} />
                          </button>
                        </div>

                      </motion.div>
                    </Link>
                  ))}
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mb-4 text-gray-600">
                    <IconCode size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">No Challenges Waiting</h3>
                  <p className="text-gray-400 max-w-md mb-6">You're all caught up! Generate a new challenge to keep practicing your skills.</p>
                  <button
                    onClick={() => setCurrentView("generate")}
                    className="text-cyan-400 hover:text-cyan-300 font-medium"
                  >
                    Generate New Challenge
                  </button>
                </div>
              )
            )}

            {/* 2. Previous Attempts (History) */}
            {activeTab === 'history' && (
              pastProblems.length > 0 ? (
                <motion.div
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {pastProblems.map((practice) => (
                    <motion.div
                      key={practice.id || practice.problem_id}
                      className="bg-neutral-900/50 rounded-xl border border-neutral-800 overflow-hidden relative group hover:border-neutral-700 transition-all shadow-lg"
                      variants={itemVariants}
                    >
                      <div className="p-6 relative z-10">
                        <div className="flex justify-between items-start mb-4">
                          <h3 className="text-lg font-semibold text-gray-200">
                            {practice.title}
                          </h3>
                          <span className={`px-2 py-1 rounded text-xs border ${getDifficultyColor(practice.difficulty)}`}>
                            {practice.difficulty}
                          </span>
                        </div>

                        <div className="flex items-center gap-6 mb-4">
                          <div>
                            <div className="text-sm text-gray-500 mb-1">Status</div>
                            <div className={`text-sm font-medium ${practice.userStatus === 'Completed' ? 'text-green-400' : 'text-yellow-400'}`}>
                              {practice.userStatus === 'Completed' ? 'Solved' : 'In Progress'}
                            </div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-500 mb-1">Score</div>
                            <div className="text-xl font-bold text-white">
                              {practice.userScore || 0}<span className="text-sm text-gray-500 font-normal">%</span>
                            </div>
                          </div>
                        </div>

                        {/* Hover Overlay Actions - 3 Buttons */}
                        <div className="absolute inset-0 bg-neutral-950/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-4 z-20">
                          <Link
                            href={`/dashboard/coding-practice/${practice.problem_id}?view=result`}
                            className="flex flex-col items-center gap-2 group/btn"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="p-3 bg-neutral-800 rounded-full text-white group-hover/btn:bg-cyan-500 transition-colors shadow-lg">
                              <IconEye size={20} />
                            </div>
                            <span className="text-xs font-medium text-gray-300 group-hover/btn:text-white">View Result</span>
                          </Link>

                          <Link
                            href={`/dashboard/coding-practice/${practice.problem_id}`}
                            className="flex flex-col items-center gap-2 group/btn"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="p-3 bg-neutral-800 rounded-full text-white group-hover/btn:bg-green-500 transition-colors shadow-lg">
                              <IconRotateClockwise size={20} />
                            </div>
                            <span className="text-xs font-medium text-gray-300 group-hover/btn:text-white">Retake</span>
                          </Link>

                          <button
                            onClick={(e) => handleDelete(e, practice, 'history')}
                            className="flex flex-col items-center gap-2 group/btn"
                          >
                            <div className="p-3 bg-neutral-800 rounded-full text-white group-hover/btn:bg-red-500 transition-colors shadow-lg">
                              <IconTrash size={20} />
                            </div>
                            <span className="text-xs font-medium text-gray-300 group-hover/btn:text-white">Delete</span>
                          </button>
                        </div>
                      </div>

                      {/* Progress Hint Line  */}
                      <div className="h-1 w-full bg-neutral-800">
                        <div className="h-full bg-green-500/50" style={{ width: `${practice.userScore || 0}%` }} />
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mb-4 text-gray-600">
                    <IconTrophy size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">No History Yet</h3>
                  <p className="text-gray-400 max-w-md">Start solving challenges to build your portfolio and improve your Job Readiness Score.</p>
                </div>
              )
            )}

          </div >
        )
        }
      </>
    );
  };


  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 to-neutral-950 pb-16">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute w-full h-full">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-cyan-500/5"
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

      {/* Header Section */}
      <motion.div
        className="bg-gradient-to-r from-neutral-800/90 to-neutral-900/90 backdrop-blur-sm text-white p-10 shadow-2xl rounded-b-3xl lg:rounded-b-[50px] border-b border-cyan-500/30"
        variants={headerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center">
              <motion.div
                className="mr-4 p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-lg"
                animate={{
                  rotate: [0, 10, -10, 10, 0],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  repeatType: "loop",
                  ease: "easeInOut",
                }}
              >
                <IconCode size={48} className="text-white" />
              </motion.div>
              <div>
                <motion.div className="flex items-baseline">
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent flex">
                    {text.split("").map((char, index) => (
                      <motion.span
                        key={index}
                        variants={letterAnimation}
                        initial="hidden"
                        animate="visible"
                        custom={index}
                      >
                        {char}
                      </motion.span>
                    ))}
                  </h1>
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
                    Interactive
                  </motion.span>
                </motion.div>
                <p className="text-gray-300 mt-2 text-lg">
                  Level up your coding skills with our AI-powered practice environment.
                  Solve real-world problems, get instant feedback, and master
                  algorithms with personalized guidance.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search challenges..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="bg-neutral-800/80 border border-neutral-700 rounded-lg pl-4 pr-10 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-white"
                />
                <motion.span
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  animate={{
                    scale: isSearchFocused ? 1.2 : 1,
                    color: isSearchFocused
                      ? "rgba(6, 182, 212, 1)"
                      : "rgba(156, 163, 175, 1)",
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <IconSearch className="w-5 h-5" />
                </motion.span>
              </div>
            </div>
          </div>

          {/* Feature Highlights */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Feature 1 */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
            >
              <motion.div
                className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center mb-3 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconCode className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Interactive Coding</h3>
              <p className="text-gray-400 text-sm mt-1">
                Real-time execution environment
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
            >
              <motion.div
                className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconTerminal2 className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Multi-Language</h3>
              <p className="text-gray-400 text-sm mt-1">
                Support for Python, JS, C++, and more
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
            >
              <motion.div
                className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mb-3 text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconCpu className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">AI Hints</h3>
              <p className="text-gray-400 text-sm mt-1">
                Intelligent logic suggestions
              </p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
            >
              <motion.div
                className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mb-3 text-green-400 group-hover:bg-green-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconRocket className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Skill Growth</h3>
              <p className="text-gray-400 text-sm mt-1">
                Track your algorithmic mastery
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {renderContent()}
      </div>

      <AlertDialog
        {...alertConfig}
        onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

export default CodingPractice;
