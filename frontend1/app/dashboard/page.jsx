"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { motion, useMotionValue, useTransform } from "framer-motion";
import QuotesComponent from "@/components/Quotes";
import {
  IconBell,
  IconArrowRight,
  IconTrophy,
  IconBrain,
  IconCode,
  IconChartBar,
  IconFileText,
  IconFileDescription,
  IconChevronRight,
  IconUserCircle,
  IconX,
  IconBook2,
  IconMicrophone,
} from "@tabler/icons-react";
import { SiRoboflow } from "react-icons/si";
import { createPortal } from "react-dom";

function Dashboard() {
  // State management
  const [dataLoading, setDataLoading] = useState(true);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [showFullGlobalRankings, setShowFullGlobalRankings] = useState(false);
  const [showFullCollegeRankings, setShowFullCollegeRankings] = useState(false);
  const [selectedSkillMetric, setSelectedSkillMetric] = useState("all");
  
  // Job Readiness Score State
  const [actualJobReadinessScore, setActualJobReadinessScore] = useState(null);
  const [scoreLoading, setScoreLoading] = useState(true);
  
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Interview Feedback Ready",
      message:
        "Your feedback for Software Engineer interview is ready to view.",
      time: "15 min ago",
      read: false,
    },
    {
      id: 2,
      title: "Resume Analysis Complete",
      message:
        "We've analyzed your resume and have some improvement suggestions.",
      time: "2 hours ago",
      read: false,
    },
    {
      id: 3,
      title: "New Learning Path Available",
      message: "Check out our new Frontend Development learning path.",
      time: "Yesterday",
      read: true,
    },
    {
      id: 4,
      title: "New Learning Path Available",
      message: "Check out our new Frontend Development learning path.",
      time: "Yesterday",
      read: true,
    },
    {
      id: 5,
      title: "New Learning Path Available",
      message: "Check out our new Frontend Development learning path.",
      time: "Yesterday",
      read: true,
    },
  ]);

  // Get user from Supabase Auth
  const { user, loading } = useAuth();

  const pulseValue = useMotionValue(0);
  const pulseOpacity = useTransform(pulseValue, [0, 1], [0.4, 0.8]);
  const pulseScale = useTransform(pulseValue, [0, 0.5, 1], [1, 1.05, 1]);

  // Fetch actual job readiness score
  useEffect(() => {
    const fetchJobReadinessScore = async () => {
      if (!user) return;
      
      try {
        const token = localStorage.getItem('backend_token');
        if (!token) {
          setScoreLoading(false);
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/assessment/score`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (response.ok) {
          const data = await response.json();
          if (data.data.scores && data.data.scores.length > 0) {
            const scoreData = data.data.scores[0]; // Get the first (primary) score
            setActualJobReadinessScore(scoreData);
          }
        }
      } catch (error) {
        console.error('Error fetching job readiness score:', error);
      } finally {
        setScoreLoading(false);
      }
    };

    fetchJobReadinessScore();
  }, [user]);

  // Mock data - Enhanced with new metrics (Fallback for users without assessment)
  const jobReadinessScore = actualJobReadinessScore ? {
    current: actualJobReadinessScore.overall_score,
    max: 1000,
    change: actualJobReadinessScore.overall_score - 700, // Calculate based on baseline
    lastWeek: 700, // Baseline for comparison
    categories: [
      { name: "Coding", score: Math.round(actualJobReadinessScore.coding_score / 10), max: 100 },
      { name: "Aptitude", score: Math.round(actualJobReadinessScore.aptitude_score / 10), max: 100 },
      { name: "Resume", score: Math.round(actualJobReadinessScore.resume_score / 10) || 0, max: 100 },
      { name: "Interview", score: Math.round(actualJobReadinessScore.interview_score / 10), max: 100 },
      { name: "Projects", score: Math.round(actualJobReadinessScore.project_score / 10) || 0, max: 100 },
    ],
  } : {
    current: 745,
    max: 1000,
    change: +12,
    lastWeek: 733,
    categories: [
      { name: "Coding", score: 85, max: 100 },
      { name: "Aptitude", score: 72, max: 100 },
      { name: "Resume", score: 78, max: 100 },
      { name: "Interview", score: 68, max: 100 },
      { name: "Projects", score: 80, max: 100 },
    ],
  };

  const skillProgressData = [
    { week: "W1", coding: 65, aptitude: 60, interview: 55, resume: 70, competition: 50 },
    { week: "W2", coding: 70, aptitude: 65, interview: 60, resume: 72, competition: 55 },
    { week: "W3", coding: 75, aptitude: 68, interview: 62, resume: 75, competition: 60 },
    { week: "W4", coding: 80, aptitude: 70, interview: 65, resume: 76, competition: 65 },
    { week: "W5", coding: 85, aptitude: 72, interview: 68, resume: 78, competition: 70 },
  ];

  const aiTasks = [
    { id: 1, type: "coding", title: "Solve Binary Tree Problem", difficulty: "Medium", priority: "high" },
    { id: 2, type: "coding", title: "Dynamic Programming Challenge", difficulty: "Hard", priority: "medium" },
    { id: 3, type: "aptitude", title: "Logical Reasoning Questions", count: 5, priority: "high" },
    { id: 4, type: "interview", title: "Mock Interview Session", duration: "30 min", priority: "medium" },
    { id: 5, type: "resume", title: "Update Skills Section", suggestion: "Add React & Node.js", priority: "low" },
    { id: 6, type: "project", title: "Build E-commerce API", complexity: "Medium", priority: "medium" },
  ];

  const skillGaps = [
    { skill: "SQL Joins & Subqueries", category: "Database", severity: "high", module: "sql-advanced" },
    { skill: "OOP Design Patterns", category: "Programming", severity: "high", module: "oop-patterns" },
    { skill: "Probability & Statistics", category: "Aptitude", severity: "medium", module: "probability-basics" },
    { skill: "Communication Skills", category: "Soft Skills", severity: "medium", module: "communication-mastery" },
  ];

  const learningPathsData = [
    {
      id: 1,
      title: "Full Stack Development",
      progress: 65,
      totalModules: 12,
      completedModules: 8,
      estimatedTime: "3 weeks",
      nextStep: "Node.js Authentication",
    },
    {
      id: 2,
      title: "Data Structures & Algorithms",
      progress: 82,
      totalModules: 15,
      completedModules: 12,
      estimatedTime: "1 week",
      nextStep: "Graph Algorithms",
    },
  ];

  const recentActivity = [
    { id: 1, action: "Completed Coding Challenge: Medium", time: "2 hours ago", icon: "code", color: "cyan" },
    { id: 2, action: "Interview Simulation Done – Score: 72%", time: "5 hours ago", icon: "trophy", color: "purple" },
    { id: 3, action: "Updated Resume – ATS Score: 82", time: "1 day ago", icon: "file", color: "blue" },
    { id: 4, action: "Joined Team Competition", time: "1 day ago", icon: "users", color: "green" },
    { id: 5, action: "Completed Aptitude Test – 85%", time: "2 days ago", icon: "brain", color: "yellow" },
  ];

  const [globalLeaderboardData] = useState(() => {
    const userRank = 156;
    const shouldShowFloating = userRank > 5;

    const baseData = [
      { rank: 1, name: "Emily Chen", score: 965, avatar: "EC", university: "MIT" },
      { rank: 2, name: "Marcus Johnson", score: 948, avatar: "MJ", university: "Stanford" },
      { rank: 3, name: "Alex Taylor", score: 932, avatar: "AT", university: "Harvard" },
      { rank: 4, name: "Sarah Williams", score: 918, avatar: "SW", university: "Berkeley" },
      { rank: 5, name: "David Kim", score: 905, avatar: "DK", university: "CMU" },
      { rank: 6, name: "Jennifer Lee", score: 892, avatar: "JL", university: "Cornell" },
      { rank: 7, name: "Michael Brown", score: 878, avatar: "MB", university: "Yale" },
      { rank: 8, name: "Lisa Wang", score: 865, avatar: "LW", university: "Princeton" },
      { rank: 9, name: "Robert Garcia", score: 852, avatar: "RG", university: "Columbia" },
      { rank: 10, name: "Anna Martinez", score: 840, avatar: "AM", university: "Duke" },
    ];

    if (shouldShowFloating) {
      return [...baseData, {
        rank: userRank,
        name: "You",
        score: 745,
        avatar: user?.firstName?.charAt(0) || "U",
        highlight: true,
        floating: true,
        university: "Your University"
      }];
    }

    return baseData;
  });

  const [collegeLeaderboardData] = useState(() => {
    const userRank = 7;
    const shouldShowFloating = userRank > 5;

    const baseData = [
      { rank: 1, name: "Priya Sharma", score: 892, avatar: "PS", department: "CSE" },
      { rank: 2, name: "Rahul Kumar", score: 878, avatar: "RK", department: "IT" },
      { rank: 3, name: "Ananya Reddy", score: 865, avatar: "AR", department: "CSE" },
      { rank: 4, name: "Vikram Singh", score: 852, avatar: "VS", department: "ECE" },
      { rank: 5, name: "Sneha Patel", score: 840, avatar: "SP", department: "CSE" },
      { rank: 6, name: "Arjun Verma", score: 825, avatar: "AV", department: "IT" },
      {
        rank: 7,
        name: "You",
        score: 745,
        avatar: user?.firstName?.charAt(0) || "U",
        highlight: true,
        department: "CSE"
      },
      { rank: 8, name: "Kavya Iyer", score: 732, avatar: "KI", department: "IT" },
      { rank: 9, name: "Aditya Joshi", score: 718, avatar: "AJ", department: "ECE" },
      { rank: 10, name: "Riya Desai", score: 705, avatar: "RD", department: "CSE" },
    ];

    if (shouldShowFloating) {
      return baseData.map((item) => {
        if (item.rank === userRank) {
          return { ...item, floating: true };
        }
        return item;
      });
    }

    return baseData;
  });

  const portfolioStatus = {
    completeness: 68,
    currentProject: "E-commerce Platform",
    projectStatus: "In Progress - 75%",
    pendingTasks: ["Add API Documentation", "Deploy to Production", "Write Unit Tests"],
    complexityScore: 7.5,
  };

  const resumeLinkedInStatus = {
    resumeScore: 78,
    linkedInScore: 62,
    resumeFeedback: ["Add quantifiable achievements", "Include more technical keywords"],
    linkedInFeedback: ["Complete all sections", "Add recommendations"],
  };

  const interviewPerformance = {
    lastScore: 72,
    strongAreas: ["Technical Knowledge", "Problem Solving"],
    weakAreas: ["Communication", "Behavioral Questions"],
    improvements: ["Practice STAR method", "Work on articulation"],
  };

  const competitionStats = {
    upcomingContests: [
      { name: "CodeSprint 2025", date: "Dec 15", participants: 1200 },
      { name: "Algo Masters", date: "Dec 22", participants: 850 },
    ],
    previousResults: [
      { name: "HackFest", rank: 23, total: 500, score: 450 },
      { name: "ByteBattle", rank: 45, total: 800, score: 380 },
    ],
    teamRank: 12,
    aiSuggestions: ["Focus on dynamic programming", "Practice time management"],
  };

  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => {
      setDataLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const pulseAnimation = () => {
      pulseValue.set(0);
      setTimeout(() => {
        pulseValue.set(1);
      }, 100);
    };

    const pulseInterval = setInterval(pulseAnimation, 3000);
    pulseAnimation(); // Run once immediately

    return () => clearInterval(pulseInterval);
  }, []);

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
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -20 },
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

  // Loading state
  if (dataLoading || loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full bg-neutral-900">\n        <div className="relative w-20 h-20 flex items-center justify-center">
          <motion.div
            className="absolute w-16 h-16 border-4 border-gray-700 rounded-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          />
          <motion.div
            className="absolute w-16 h-16 border-4 border-transparent border-t-cyan-500 rounded-full"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              rotate: 360,
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
              ease: "linear",
            }}
          />
          <motion.div
            className="text-cyan-500"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{
              scale: [0.5, 1, 0.5],
              opacity: [0.2, 1, 0.2],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <SiRoboflow size={28} />
          </motion.div>
        </div>
        <motion.p
          className="mt-6 text-lg text-gray-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          Loading your dashboard...
        </motion.p>
      </div>
    );
  }
  // Calculate unread notifications
  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true }))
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
        className="bg-gradient-to-r from-neutral-800/90 to-neutral-900/90 backdrop-blur-sm text-white p-6 shadow-2xl border-b border-cyan-500/30"
        variants={headerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            <motion.div
              className="flex items-center"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <div className="relative mr-4">
                {user?.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt={user.user_metadata?.full_name || user.email || "User"}
                    className="w-12 h-12 rounded-full border-2 border-cyan-400"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold">
                    {user?.email?.charAt(0).toUpperCase() || "U"}
                  </div>
                )}
                <motion.div
                  className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-neutral-800"
                  animate={{
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatType: "loop",
                  }}
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Welcome, {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || "User"}
                </h1>
                <p className="text-gray-400">
                  Let's continue improving your skills today
                </p>
              </div>
            </motion.div>

            {/* Notification Bell */}
            <div className="relative">
              <motion.button
                className="p-2 rounded-full bg-neutral-800 hover:bg-neutral-700 transition-colors relative"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setNotificationOpen(!notificationOpen)}
              >
                <IconBell className="w-6 h-6 text-cyan-400" />
                {unreadCount > 0 && (
                  <motion.div
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                  >
                    {unreadCount}
                  </motion.div>
                )}
              </motion.button>

              {/* Notification Dropdown */}
              {notificationOpen &&
                createPortal(
                  <motion.div
                    className="fixed top-24 right-20 w-80 bg-neutral-800 rounded-xl shadow-xl border border-neutral-700 z-[9999]"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    {/* Header */}
                    <div className="p-3 border-b border-neutral-700 flex justify-between items-center">
                      <h3 className="font-semibold text-white">
                        Notifications
                      </h3>
                      <div className="flex space-x-2">
                        <button
                          className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                          onClick={markAllAsRead}
                        >
                          Mark all as read
                        </button>
                        <button
                          className="text-gray-400 hover:text-white transition-colors"
                          onClick={() => setNotificationOpen(false)}
                        >
                          <IconX size={16} />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div
                      className="max-h-72 overflow-y-auto "
                      style={{ scrollbarWidth: "none" }}
                    >
                      {notifications.length > 0 ? (
                        notifications.map((notification) => (
                          <motion.div
                            key={notification.id}
                            className={`p-3 border-b border-neutral-700 hover:bg-neutral-700/30 cursor-pointer ${
                              !notification.read ? "bg-neutral-700/20" : ""
                            }`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            whileHover={{ x: 3 }}
                          >
                            <style jsx>{`
                              div::-webkit-scrollbar {
                                display: none;
                              }
                            `}</style>
                            <div className="flex justify-between">
                              <h4 className="font-medium text-white">
                                {notification.title}
                              </h4>
                              <span className="text-xs text-gray-400">
                                {notification.time}
                              </span>
                            </div>
                            <p className="text-sm text-gray-300 mt-1">
                              {notification.message}
                            </p>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-cyan-500 rounded-full absolute top-4 left-2" />
                            )}
                          </motion.div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-gray-400">
                          No notifications
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="p-2 text-center">
                      <button className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
                        View all notifications
                      </button>
                    </div>
                  </motion.div>,
                  document.body
                )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Motivational Quote */}
        <motion.div
          className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg mb-8"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
        >
          <div className="text-center">
            <QuotesComponent/>
          </div>
        </motion.div>

        {/* Dashboard Grid */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Main Content - Column 1 & 2 */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 1. Job-Readiness Score - Main Element */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/30 shadow-2xl"
              variants={itemVariants}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <IconTrophy className="w-7 h-7 text-cyan-400" />
                  Job-Readiness Score
                </h2>
                <div className="text-right">
                  <div className="text-sm text-gray-400">vs Last Week</div>
                  <div className={`text-lg font-bold ${jobReadinessScore.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {jobReadinessScore.change >= 0 ? '+' : ''}{jobReadinessScore.change}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Score Circle */}
                <div className="flex flex-col items-center justify-center">
                  <div className="relative w-48 h-48">
                    <svg className="transform -rotate-90 w-48 h-48">
                      <circle
                        cx="96"
                        cy="96"
                        r="88"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        className="text-neutral-700"
                      />
                      <motion.circle
                        cx="96"
                        cy="96"
                        r="88"
                        stroke="url(#gradient)"
                        strokeWidth="12"
                        fill="none"
                        strokeLinecap="round"
                        initial={{ strokeDasharray: "0 552.92" }}
                        animate={{ 
                          strokeDasharray: `${(jobReadinessScore.current / jobReadinessScore.max) * 552.92} 552.92` 
                        }}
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
                      <span className="text-5xl font-bold text-white">{jobReadinessScore.current}</span>
                      <span className="text-gray-400 text-sm">/ {jobReadinessScore.max}</span>
                    </div>
                  </div>
                  <motion.div
                    className="mt-4 px-4 py-2 bg-cyan-500/20 rounded-full"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    <span className="text-cyan-400 font-semibold">
                      {Math.round((jobReadinessScore.current / jobReadinessScore.max) * 100)}% Ready
                    </span>
                  </motion.div>
                </div>

                {/* Category Breakdown */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white mb-4">Category Breakdown</h3>
                  {jobReadinessScore.categories.map((category, index) => (
                    <motion.div
                      key={category.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + index * 0.1 }}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-300 text-sm">{category.name}</span>
                        <span className="text-white font-semibold">{category.score}/{category.max}</span>
                      </div>
                      <div className="h-2 w-full bg-neutral-700 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${(category.score / category.max) * 100}%` }}
                          transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* 2. Skill Progress Summary */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <IconChartBar className="w-6 h-6 text-purple-400" />
                  Skill Progress Trends
                </h3>
                <div className="flex gap-2">
                  {['all', 'coding', 'aptitude', 'interview'].map((metric) => (
                    <button
                      key={metric}
                      onClick={() => setSelectedSkillMetric(metric)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                        selectedSkillMetric === metric
                          ? 'bg-cyan-500 text-white'
                          : 'bg-neutral-700 text-gray-300 hover:bg-neutral-600'
                      }`}
                    >
                      {metric.charAt(0).toUpperCase() + metric.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-64 flex items-end justify-between gap-3">
                {skillProgressData.map((week, weekIndex) => (
                  <div key={week.week} className="flex-1 flex flex-col items-center">
                    <div className="w-full h-full flex items-end justify-center gap-0.5 mb-2">
                      {['coding', 'aptitude', 'interview', 'resume', 'competition'].map((skill, skillIndex) => {
                        const colors = {
                          coding: 'bg-blue-500',
                          aptitude: 'bg-purple-500',
                          interview: 'bg-cyan-500',
                          resume: 'bg-green-500',
                          competition: 'bg-yellow-500'
                        };
                        
                        if (selectedSkillMetric !== 'all' && selectedSkillMetric !== skill) return null;
                        
                        const visibleSkills = selectedSkillMetric === 'all' 
                          ? ['coding', 'aptitude', 'interview', 'resume', 'competition']
                          : [selectedSkillMetric];
                        
                        return (
                          <motion.div
                            key={skill}
                            className={`${colors[skill]} rounded-t relative group`}
                            style={{ 
                              width: `${100 / visibleSkills.length}%`,
                              minWidth: selectedSkillMetric === 'all' ? '8px' : '20px'
                            }}
                            initial={{ height: 0 }}
                            animate={{ height: `${(week[skill] / 100) * 200}px` }}
                            transition={{ delay: weekIndex * 0.1 + skillIndex * 0.05, duration: 0.5 }}
                          >
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-neutral-900 px-2 py-1 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                              {skill.charAt(0).toUpperCase() + skill.slice(1)}: {week[skill]}%
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                    <span className="text-xs text-gray-400">{week.week}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-4 justify-center">
                {[
                  { name: 'Coding', color: 'bg-blue-500' },
                  { name: 'Aptitude', color: 'bg-purple-500' },
                  { name: 'Interview', color: 'bg-cyan-500' },
                  { name: 'Resume', color: 'bg-green-500' },
                  { name: 'Competition', color: 'bg-yellow-500' }
                ].map((legend) => (
                  <div key={legend.name} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded ${legend.color}`} />
                    <span className="text-xs text-gray-300">{legend.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* 3. Upcoming Tasks (AI Generated) */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <SiRoboflow className="w-6 h-6 text-cyan-400" />
                AI-Generated Daily Tasks
              </h3>
              <div className="space-y-3">
                {aiTasks.map((task, index) => {
                  const typeIcons = {
                    coding: <IconCode className="w-5 h-5" />,
                    aptitude: <IconBrain className="w-5 h-5" />,
                    interview: <IconMicrophone className="w-5 h-5" />,
                    resume: <IconFileText className="w-5 h-5" />,
                    project: <IconChartBar className="w-5 h-5" />
                  };
                  const typeColors = {
                    coding: 'bg-blue-500/20 text-blue-400',
                    aptitude: 'bg-purple-500/20 text-purple-400',
                    interview: 'bg-cyan-500/20 text-cyan-400',
                    resume: 'bg-green-500/20 text-green-400',
                    project: 'bg-yellow-500/20 text-yellow-400'
                  };
                  const priorityColors = {
                    high: 'border-red-500/50 bg-red-500/10',
                    medium: 'border-yellow-500/50 bg-yellow-500/10',
                    low: 'border-gray-500/50 bg-gray-500/10'
                  };

                  return (
                    <motion.div
                      key={task.id}
                      className={`border-l-4 ${priorityColors[task.priority]} rounded-lg p-4 hover:bg-neutral-700/30 transition-all cursor-pointer`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ x: 5 }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className={`p-2 rounded-lg ${typeColors[task.type]}`}>
                            {typeIcons[task.type]}
                          </div>
                          <div className="flex-1">
                            <h4 className="text-white font-medium">{task.title}</h4>
                            <div className="flex gap-2 mt-1 flex-wrap">
                              {task.difficulty && (
                                <span className="text-xs px-2 py-1 bg-neutral-700 text-gray-300 rounded">
                                  {task.difficulty}
                                </span>
                              )}
                              {task.count && (
                                <span className="text-xs px-2 py-1 bg-neutral-700 text-gray-300 rounded">
                                  {task.count} questions
                                </span>
                              )}
                              {task.duration && (
                                <span className="text-xs px-2 py-1 bg-neutral-700 text-gray-300 rounded">
                                  {task.duration}
                                </span>
                              )}
                              {task.complexity && (
                                <span className="text-xs px-2 py-1 bg-neutral-700 text-gray-300 rounded">
                                  Complexity: {task.complexity}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button className="text-cyan-400 hover:text-cyan-300">
                          <IconArrowRight className="w-5 h-5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* 4. Current Skill Gaps */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <IconBrain className="w-6 h-6 text-red-400" />
                Skill Gaps to Address
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {skillGaps.map((gap, index) => {
                  const severityColors = {
                    high: 'border-red-500/50 bg-red-500/10',
                    medium: 'border-yellow-500/50 bg-yellow-500/10',
                    low: 'border-green-500/50 bg-green-500/10'
                  };

                  return (
                    <motion.div
                      key={gap.skill}
                      className={`border-2 ${severityColors[gap.severity]} rounded-lg p-4 hover:scale-105 transition-all cursor-pointer`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-white font-semibold">{gap.skill}</h4>
                        <span className={`text-xs px-2 py-1 rounded ${
                          gap.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                          gap.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-green-500/20 text-green-400'
                        }`}>
                          {gap.severity.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-gray-400 text-sm mb-3">{gap.category}</p>
                      <button className="text-cyan-400 hover:text-cyan-300 text-sm font-medium flex items-center gap-1">
                        <IconBook2 className="w-4 h-4" />
                        Start Learning Module
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* 5. Ongoing Learning Paths */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <IconBook2 className="w-6 h-6 text-green-400" />
                Your Learning Paths
              </h3>
              <div className="space-y-4">
                {learningPathsData.map((path, index) => (
                  <motion.div
                    key={path.id}
                    className="bg-neutral-800/60 rounded-lg p-5"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="text-white font-semibold text-lg">{path.title}</h4>
                        <p className="text-gray-400 text-sm mt-1">
                          {path.completedModules} of {path.totalModules} modules completed
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-cyan-400">{path.progress}%</div>
                        <div className="text-xs text-gray-400">Complete</div>
                      </div>
                    </div>
                    
                    <div className="h-3 w-full bg-neutral-700 rounded-full overflow-hidden mb-3">
                      <motion.div
                        className="h-full bg-gradient-to-r from-green-500 to-cyan-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${path.progress}%` }}
                        transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-xs">Next Step:</p>
                        <p className="text-white text-sm font-medium">{path.nextStep}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-400 text-xs">Est. Time:</p>
                        <p className="text-cyan-400 text-sm font-semibold">{path.estimatedTime}</p>
                      </div>
                    </div>

                    <button className="mt-4 w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-2 rounded-lg hover:shadow-lg hover:shadow-cyan-500/20 transition-all font-medium flex items-center justify-center gap-2">
                      Continue Learning
                      <IconArrowRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* 6. Recent Activity */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <IconChartBar className="w-6 h-6 text-blue-400" />
                Recent Activity
              </h3>
              <div className="space-y-3">
                {recentActivity.map((activity, index) => {
                  const icons = {
                    code: <IconCode className="w-5 h-5" />,
                    trophy: <IconTrophy className="w-5 h-5" />,
                    file: <IconFileText className="w-5 h-5" />,
                    users: <IconUserCircle className="w-5 h-5" />,
                    brain: <IconBrain className="w-5 h-5" />
                  };
                  const colors = {
                    cyan: 'bg-cyan-500/20 text-cyan-400',
                    purple: 'bg-purple-500/20 text-purple-400',
                    blue: 'bg-blue-500/20 text-blue-400',
                    green: 'bg-green-500/20 text-green-400',
                    yellow: 'bg-yellow-500/20 text-yellow-400'
                  };

                  return (
                    <motion.div
                      key={activity.id}
                      className="flex items-center gap-4 p-3 bg-neutral-800/40 rounded-lg hover:bg-neutral-700/40 transition-all"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className={`p-2 rounded-lg ${colors[activity.color]}`}>
                        {icons[activity.icon]}
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium text-sm">{activity.action}</p>
                        <p className="text-gray-400 text-xs">{activity.time}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* 8. Portfolio & Project Status */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <IconChartBar className="w-6 h-6 text-orange-400" />
                Portfolio & Projects
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-gray-300">Portfolio Completeness</span>
                    <span className="text-2xl font-bold text-cyan-400">{portfolioStatus.completeness}%</span>
                  </div>
                  <div className="h-3 w-full bg-neutral-700 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-orange-500 to-cyan-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${portfolioStatus.completeness}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Current Project:</span>
                      <span className="text-white font-medium">{portfolioStatus.currentProject}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Status:</span>
                      <span className="text-green-400 font-medium">{portfolioStatus.projectStatus}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Complexity Score:</span>
                      <span className="text-cyan-400 font-bold">{portfolioStatus.complexityScore}/10</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-3">Pending Tasks</h4>
                  <div className="space-y-2">
                    {portfolioStatus.pendingTasks.map((task, index) => (
                      <motion.div
                        key={index}
                        className="flex items-center gap-2 p-2 bg-neutral-800/60 rounded"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="w-2 h-2 bg-orange-400 rounded-full" />
                        <span className="text-gray-300 text-sm">{task}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar - Column 3 */}
          <div className="lg:col-span-1 space-y-6">
            <motion.h2
              className="text-xl font-bold text-white mb-4"
              variants={itemVariants}
            >
              Leaderboards
            </motion.h2>

            {/* 7. Global Leaderboard */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl border border-neutral-700 shadow-lg overflow-hidden"
              variants={itemVariants}
            >
              <div className="p-4 border-b border-neutral-700 bg-gradient-to-r from-cyan-500/10 to-blue-500/10">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <IconTrophy className="w-5 h-5 text-yellow-400" />
                  Global Ranking
                </h3>
                <p className="text-gray-400 text-sm">Worldwide performance</p>
              </div>

              <div className="relative" style={{ height: "320px" }}>
                <div
                  className={`absolute inset-0 transition-all duration-300 ${
                    showFullGlobalRankings ? "overflow-y-auto" : "overflow-hidden"
                  } no-scrollbar`}
                >
                  {globalLeaderboardData
                    .filter((user) => !user.floating)
                    .slice(0, showFullGlobalRankings ? 10 : 5)
                    .map((user, index, array) => (
                      <motion.div
                        key={`global-${user.rank}`}
                        className={`flex items-center p-3 ${
                          user.highlight
                            ? "bg-cyan-500/10 border-y border-cyan-500/30"
                            : index !== array.length - 1
                            ? "border-b border-neutral-700"
                            : ""
                        }`}
                        whileHover={{
                          backgroundColor: user.highlight
                            ? "rgba(8, 145, 178, 0.2)"
                            : "rgba(38, 38, 38, 0.6)",
                        }}
                      >
                        <div className="w-8 text-center font-bold text-gray-400">
                          {user.rank <= 3 ? (
                            <IconTrophy
                              className={`w-5 h-5 mx-auto ${
                                user.rank === 1
                                  ? "text-yellow-500"
                                  : user.rank === 2
                                  ? "text-gray-300"
                                  : "text-amber-700"
                              }`}
                            />
                          ) : (
                            user.rank
                          )}
                        </div>
                        <div className="flex-1 ml-3">
                          <div
                            className={`h-8 w-8 rounded-full ${
                              user.highlight
                                ? "bg-gradient-to-br from-cyan-500 to-blue-600"
                                : "bg-neutral-700"
                            } flex items-center justify-center text-white text-sm font-bold float-left mr-3`}
                          >
                            {user.avatar}
                          </div>
                          <div>
                            <span
                              className={`font-medium ${
                                user.highlight ? "text-cyan-400" : "text-white"
                              }`}
                            >
                              {user.name}
                            </span>
                            <p className="text-xs text-gray-400">{user.university}</p>
                          </div>
                        </div>
                        <div className="font-bold text-right">
                          <span
                            className={
                              user.highlight ? "text-cyan-400" : "text-white"
                            }
                          >
                            {user.score}
                          </span>
                        </div>
                      </motion.div>
                    ))}

                  {!showFullGlobalRankings &&
                    globalLeaderboardData.some((user) => user.floating) && (
                      <>
                        <div className="py-2 px-3 text-center text-gray-400 text-xs border-y border-neutral-700">
                          <span>• • •</span>
                        </div>
                        <motion.div
                          key="floating-global-user"
                          className="flex items-center p-3 bg-cyan-500/10 border-y border-cyan-500/30"
                          whileHover={{
                            backgroundColor: "rgba(8, 145, 178, 0.2)",
                          }}
                        >
                          <div className="w-8 text-center font-bold text-gray-400">
                            {
                              globalLeaderboardData.find((user) => user.floating)
                                ?.rank
                            }
                          </div>
                          <div className="flex-1 ml-3">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold float-left mr-3">
                              {
                                globalLeaderboardData.find((user) => user.floating)
                                  ?.avatar
                              }
                            </div>
                            <div>
                              <span className="font-medium text-cyan-400">
                                {
                                  globalLeaderboardData.find((user) => user.floating)
                                    ?.name
                                }
                              </span>
                              <p className="text-xs text-gray-400">
                                {
                                  globalLeaderboardData.find((user) => user.floating)
                                    ?.university
                                }
                              </p>
                            </div>
                          </div>
                          <div className="font-bold text-right">
                            <span className="text-cyan-400">
                              {
                                globalLeaderboardData.find((user) => user.floating)
                                  ?.score
                              }
                            </span>
                          </div>
                        </motion.div>
                      </>
                    )}
                </div>
              </div>

              <div className="p-4 border-t border-neutral-700 bg-neutral-800/80">
                <motion.button
                  className="w-full flex items-center justify-center gap-2 py-2 text-cyan-400 hover:text-cyan-300 text-sm font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowFullGlobalRankings((prev) => !prev)}
                >
                  {showFullGlobalRankings ? (
                    <>
                      <IconChevronRight className="w-4 h-4 rotate-90" />
                      <span>Show less</span>
                    </>
                  ) : (
                    <>
                      <IconTrophy className="w-4 h-4" />
                      <span>View full rankings</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>

            {/* 7. College Leaderboard */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl border border-neutral-700 shadow-lg overflow-hidden"
              variants={itemVariants}
            >
              <div className="p-4 border-b border-neutral-700 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <IconTrophy className="w-5 h-5 text-purple-400" />
                  College Ranking
                </h3>
                <p className="text-gray-400 text-sm">Your university performance</p>
              </div>

              <div className="relative" style={{ height: "320px" }}>
                <div
                  className={`absolute inset-0 transition-all duration-300 ${
                    showFullCollegeRankings ? "overflow-y-auto" : "overflow-hidden"
                  } no-scrollbar`}
                >
                  {collegeLeaderboardData
                    .filter((user) => !user.floating)
                    .slice(0, showFullCollegeRankings ? undefined : 5)
                    .map((user, index, array) => (
                      <motion.div
                        key={`college-${user.rank}`}
                        className={`flex items-center p-3 ${
                          user.highlight
                            ? "bg-purple-500/10 border-y border-purple-500/30"
                            : index !== array.length - 1
                            ? "border-b border-neutral-700"
                            : ""
                        }`}
                        whileHover={{
                          backgroundColor: user.highlight
                            ? "rgba(168, 85, 247, 0.2)"
                            : "rgba(38, 38, 38, 0.6)",
                        }}
                      >
                        <div className="w-8 text-center font-bold text-gray-400">
                          {user.rank <= 3 ? (
                            <IconTrophy
                              className={`w-5 h-5 mx-auto ${
                                user.rank === 1
                                  ? "text-yellow-500"
                                  : user.rank === 2
                                  ? "text-gray-300"
                                  : "text-amber-700"
                              }`}
                            />
                          ) : (
                            user.rank
                          )}
                        </div>
                        <div className="flex-1 ml-3">
                          <div
                            className={`h-8 w-8 rounded-full ${
                              user.highlight
                                ? "bg-gradient-to-br from-purple-500 to-pink-600"
                                : "bg-neutral-700"
                            } flex items-center justify-center text-white text-sm font-bold float-left mr-3`}
                          >
                            {user.avatar}
                          </div>
                          <div>
                            <span
                              className={`font-medium ${
                                user.highlight ? "text-purple-400" : "text-white"
                              }`}
                            >
                              {user.name}
                            </span>
                            <p className="text-xs text-gray-400">{user.department}</p>
                          </div>
                        </div>
                        <div className="font-bold text-right">
                          <span
                            className={
                              user.highlight ? "text-purple-400" : "text-white"
                            }
                          >
                            {user.score}
                          </span>
                        </div>
                      </motion.div>
                    ))}

                  {!showFullCollegeRankings &&
                    collegeLeaderboardData.some((user) => user.floating) && (
                      <>
                        <div className="py-2 px-3 text-center text-gray-400 text-xs border-y border-neutral-700">
                          <span>• • •</span>
                        </div>
                        <motion.div
                          key="floating-college-user"
                          className="flex items-center p-3 bg-purple-500/10 border-y border-purple-500/30"
                          whileHover={{
                            backgroundColor: "rgba(168, 85, 247, 0.2)",
                          }}
                        >
                          <div className="w-8 text-center font-bold text-gray-400">
                            {
                              collegeLeaderboardData.find((user) => user.floating)
                                ?.rank
                            }
                          </div>
                          <div className="flex-1 ml-3">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-sm font-bold float-left mr-3">
                              {
                                collegeLeaderboardData.find((user) => user.floating)
                                  ?.avatar
                              }
                            </div>
                            <div>
                              <span className="font-medium text-purple-400">
                                {
                                  collegeLeaderboardData.find((user) => user.floating)
                                    ?.name
                                }
                              </span>
                              <p className="text-xs text-gray-400">
                                {
                                  collegeLeaderboardData.find((user) => user.floating)
                                    ?.department
                                }
                              </p>
                            </div>
                          </div>
                          <div className="font-bold text-right">
                            <span className="text-purple-400">
                              {
                                collegeLeaderboardData.find((user) => user.floating)
                                  ?.score
                              }
                            </span>
                          </div>
                        </motion.div>
                      </>
                    )}
                </div>
              </div>

              <div className="p-4 border-t border-neutral-700 bg-neutral-800/80">
                <motion.button
                  className="w-full flex items-center justify-center gap-2 py-2 text-purple-400 hover:text-purple-300 text-sm font-medium"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowFullCollegeRankings((prev) => !prev)}
                >
                  {showFullCollegeRankings ? (
                    <>
                      <IconChevronRight className="w-4 h-4 rotate-90" />
                      <span>Show less</span>
                    </>
                  ) : (
                    <>
                      <IconTrophy className="w-4 h-4" />
                      <span>View full rankings</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>

            {/* 9. Resume & LinkedIn Status */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                <IconFileText className="w-5 h-5 text-purple-400" />
                Resume & LinkedIn
              </h3>
              
              <div className="space-y-4">
                <div className="bg-neutral-800/60 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-gray-300 font-medium text-sm">Resume ATS Score</span>
                    <span className={`text-2xl font-bold ${
                      resumeLinkedInStatus.resumeScore >= 80 ? 'text-green-400' :
                      resumeLinkedInStatus.resumeScore >= 60 ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>
                      {resumeLinkedInStatus.resumeScore}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-neutral-700 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${
                        resumeLinkedInStatus.resumeScore >= 80 ? 'bg-green-500' :
                        resumeLinkedInStatus.resumeScore >= 60 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${resumeLinkedInStatus.resumeScore}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                  <div className="mt-2 space-y-1">
                    {resumeLinkedInStatus.resumeFeedback.slice(0, 2).map((feedback, index) => (
                      <p key={index} className="text-xs text-gray-400">• {feedback}</p>
                    ))}
                  </div>
                </div>

                <div className="bg-neutral-800/60 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-gray-300 font-medium text-sm">LinkedIn Score</span>
                    <span className={`text-2xl font-bold ${
                      resumeLinkedInStatus.linkedInScore >= 80 ? 'text-green-400' :
                      resumeLinkedInStatus.linkedInScore >= 60 ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>
                      {resumeLinkedInStatus.linkedInScore}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-neutral-700 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${
                        resumeLinkedInStatus.linkedInScore >= 80 ? 'bg-green-500' :
                        resumeLinkedInStatus.linkedInScore >= 60 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${resumeLinkedInStatus.linkedInScore}%` }}
                      transition={{ duration: 1 }}
                    />
                  </div>
                  <div className="mt-2 space-y-1">
                    {resumeLinkedInStatus.linkedInFeedback.slice(0, 2).map((feedback, index) => (
                      <p key={index} className="text-xs text-gray-400">• {feedback}</p>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 10. Interview Performance */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                <IconMicrophone className="w-5 h-5 text-cyan-400" />
                Interview Performance
              </h3>
              
              <div className="flex flex-col items-center mb-4">
                <span className="text-gray-400 text-sm mb-2">Last Interview Score</span>
                <span className="text-4xl font-bold text-cyan-400">{interviewPerformance.lastScore}%</span>
              </div>

              <div className="space-y-3">
                <div>
                  <h4 className="text-green-400 font-semibold mb-2 text-sm flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full" />
                    Strong Areas
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {interviewPerformance.strongAreas.map((area, index) => (
                      <span key={index} className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-red-400 font-semibold mb-2 text-sm flex items-center gap-2">
                    <div className="w-2 h-2 bg-red-400 rounded-full" />
                    To Improve
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {interviewPerformance.weakAreas.map((area, index) => (
                      <span key={index} className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs">
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 11. Competition Stats */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                <IconTrophy className="w-5 h-5 text-yellow-400" />
                Competition Stats
              </h3>

              <div className="space-y-3 mb-4">
                <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <p className="text-yellow-400 font-semibold text-sm">Team Rank</p>
                  <p className="text-white text-2xl font-bold">#{competitionStats.teamRank}</p>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-2 text-sm">Upcoming Contests</h4>
                  <div className="space-y-2">
                    {competitionStats.upcomingContests.map((contest, index) => (
                      <div
                        key={index}
                        className="bg-neutral-800/60 rounded-lg p-2"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h5 className="text-white font-medium text-sm">{contest.name}</h5>
                            <p className="text-gray-400 text-xs">{contest.participants} participants</p>
                          </div>
                          <span className="text-cyan-400 text-xs font-semibold">{contest.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-2 text-sm">Previous Results</h4>
                  <div className="space-y-2">
                    {competitionStats.previousResults.map((result, index) => (
                      <div
                        key={index}
                        className="bg-neutral-800/60 rounded-lg p-2"
                      >
                        <div className="flex justify-between items-center">
                          <h5 className="text-white font-medium text-sm">{result.name}</h5>
                          <span className="text-cyan-400 font-bold text-sm">#{result.rank}</span>
                        </div>
                        <p className="text-gray-400 text-xs">of {result.total} participants</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Activity Stats Card */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-lg font-medium text-white mb-4">
                Weekly Activity
              </h3>
              <div className="grid grid-cols-7 gap-1">
                {[...Array(7)].map((_, i) => {
                  const activity = Math.random();
                  let bgColor = "bg-neutral-700/50";
                  if (activity > 0.7) bgColor = "bg-cyan-500";
                  else if (activity > 0.4) bgColor = "bg-cyan-500/60";
                  else if (activity > 0.1) bgColor = "bg-cyan-500/30";

                  return (
                    <motion.div
                      key={i}
                      className={`h-16 rounded ${bgColor}`}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: i * 0.05 + 0.5, duration: 0.4 }}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
              <div className="mt-4 pt-4 border-t border-neutral-700">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-300">Current streak:</span>
                  <span className="text-cyan-400 font-bold">5 days</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-300">Longest streak:</span>
                  <span className="text-cyan-400 font-bold">12 days</span>
                </div>
              </div>
            </motion.div>

            {/* Quick Actions Card */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800/60 to-neutral-900/60 backdrop-blur-sm rounded-xl p-6 border border-neutral-700 shadow-lg"
              variants={itemVariants}
            >
              <h3 className="text-lg font-medium text-white mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <motion.button
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-white p-3 rounded-lg flex items-center justify-between"
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center">
                    <div className="bg-cyan-500/20 p-2 rounded-lg mr-3">
                      <IconMicrophone className="w-5 h-5 text-cyan-400" />
                    </div>
                    <span>Start Mock Interview</span>
                  </div>
                  <IconArrowRight className="w-4 h-4 text-gray-400" />
                </motion.button>

                <motion.button
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-white p-3 rounded-lg flex items-center justify-between"
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center">
                    <div className="bg-blue-500/20 p-2 rounded-lg mr-3">
                      <IconFileText className="w-5 h-5 text-blue-400" />
                    </div>
                    <span>Create Resume</span>
                  </div>
                  <IconArrowRight className="w-4 h-4 text-gray-400" />
                </motion.button>

                <motion.button
                  className="w-full bg-neutral-800 hover:bg-neutral-700 text-white p-3 rounded-lg flex items-center justify-between"
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center">
                    <div className="bg-purple-500/20 p-2 rounded-lg mr-3">
                      <IconCode className="w-5 h-5 text-purple-400" />
                    </div>
                    <span>Practice Coding</span>
                  </div>
                  <IconArrowRight className="w-4 h-4 text-gray-400" />
                </motion.button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Dashboard;

