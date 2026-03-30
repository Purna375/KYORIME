"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FaRobot } from "react-icons/fa";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import {
  IconArrowRight,
  IconLoader2,
  IconMicrophone,
  IconPlus,
  IconEye,
  IconRefresh,
  IconTrash,
  IconClock,
  IconCalendar,
  IconFilePlus,
  IconRobot,
} from "@tabler/icons-react";

import { useAuth } from "@/contexts/AuthContext";
import InterviewStartDialog from "./_components/InterviewStartDialog";
import InterviewInterface from "./_components/InterviewInterfaceWithSocket";
import InterviewResults from "./_components/InterviewResults";
import AlertDialog from "@/components/ui/AlertDialog";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api';

function MockInterviewPage() {
  const { backendToken } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // State management
  const [hoveredInterview, setHoveredInterview] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);

  // Interview flow states
  const [showStartDialog, setShowStartDialog] = useState(false);
  const [interviewActive, setInterviewActive] = useState(false);
  const [interviewData, setInterviewData] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false });

  // Animation values
  const pulseValue = useMotionValue(0);
  const pulseOpacity = useTransform(pulseValue, [0, 1], [0.4, 0.8]);
  const pulseScale = useTransform(pulseValue, [0, 0.5, 1], [1, 1.05, 1]);

  // Real data for previous interviews
  const [previousInterviews, setPreviousInterviews] = useState([]);

  useEffect(() => {
    setMounted(true);

    // Fetch previous interviews from backend
    const fetchInterviews = async () => {
      if (!backendToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/interviews`, {
          headers: {
            'Authorization': `Bearer ${backendToken}`
          }
        });

        if (response.ok) {
          const { data } = await response.json();
          setPreviousInterviews(data || []);
        }
      } catch (error) {
        console.error('Error fetching interviews:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInterviews();
  }, [backendToken]);

  // Check URL for interview ID and load state
  useEffect(() => {
    if (!backendToken) return;

    const interviewId = searchParams.get('id');
    const view = searchParams.get('view');

    if (interviewId && view === 'results') {
      // Load results for this interview
      loadInterviewResults(interviewId);
    } else if (interviewId && view === 'active') {
      // Resume active interview
      const role = searchParams.get('role');
      const company = searchParams.get('company');
      const experience = searchParams.get('experience');

      if (role) {
        setInterviewData({
          id: interviewId,
          role,
          company: company || 'Not specified',
          experience: experience || '0'
        });
        setInterviewActive(true);
      }
    }
  }, [searchParams, backendToken]);

  // Load interview results from backend
  const loadInterviewResults = async (interviewId) => {
    try {
      const response = await fetch(`${API_URL}/interviews/${interviewId}`, {
        headers: {
          'Authorization': `Bearer ${backendToken}`
        }
      });

      if (response.ok) {
        const { data } = await response.json();
        setResults(data);
        setShowResults(true);
      }
    } catch (error) {
      console.error('Error loading interview results:', error);
    }
  };

  useEffect(() => {
    const pulseAnimation = () => {
      pulseValue.set(0);
      setTimeout(() => {
        pulseValue.set(1);
      }, 100);
    };

    // Start the pulse animation and repeat every 3 seconds
    const pulseInterval = setInterval(pulseAnimation, 3000);
    pulseAnimation(); // Run once immediately

    return () => clearInterval(pulseInterval);
  }, []);

  // Handle starting interview from dialog
  const handleStartInterview = async (formData) => {
    try {
      // Step 1: Upload resume
      const resumeFormData = new FormData();
      resumeFormData.append('resume', formData.resume);

      const uploadResponse = await fetch(`${API_URL}/interviews/resumes/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${backendToken}`
        },
        body: resumeFormData
      });

      if (!uploadResponse.ok) {
        const error = await uploadResponse.json();
        throw new Error(error.message || 'Failed to upload resume');
      }

      const { data: { resumeId } } = await uploadResponse.json();

      // Step 2: Create interview
      const createResponse = await fetch(`${API_URL}/interviews`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${backendToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          resumeId,
          role: formData.role,
          company: formData.company || 'Not specified',
          experienceLevel: parseInt(formData.experience) || 0
        })
      });

      if (!createResponse.ok) {
        const error = await createResponse.json();
        throw new Error(error.message || 'Failed to create interview');
      }

      const { data: interview } = await createResponse.json();

      // Step 3: Start the interview
      setInterviewData({
        id: interview.interviewId,
        role: formData.role,
        company: formData.company,
        experience: formData.experience
      });

      // Update URL with interview ID
      router.push(`/dashboard/ai-interview?id=${interview.interviewId}&view=active&role=${encodeURIComponent(formData.role)}&company=${encodeURIComponent(formData.company || 'Not specified')}&experience=${formData.experience || 0}`);

      setShowStartDialog(false);
      setInterviewActive(true);
    } catch (error) {
      console.error('Error starting interview:', error);
      setAlertConfig({
        isOpen: true,
        title: "Error",
        message: `Failed to start interview: ${error.message}`,
        type: "error"
      });
    }
  };

  // Handle interview completion
  const handleInterviewComplete = (interviewResults) => {
    setResults(interviewResults);
    setInterviewActive(false);
    setShowResults(true);

    // Update URL to results view
    if (interviewResults.interviewId) {
      router.push(`/dashboard/ai-interview?id=${interviewResults.interviewId}&view=results`);
    }
  };

  // Handle retry interview
  const handleRetryInterview = () => {
    setShowResults(false);
    setResults(null);
    setInterviewData(null);
    router.push('/dashboard/ai-interview');
    setShowStartDialog(true);
  };

  // Handle close results
  const handleCloseResults = () => {
    setShowResults(false);
    setResults(null);
    setInterviewData(null);
    router.push('/dashboard/ai-interview');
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

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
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

  const loaderCircleVariants = {
    hidden: { opacity: 0, rotate: 0 },
    visible: {
      opacity: 1,
      rotate: 360,
      transition: {
        duration: 1.5,
        ease: "linear",
        repeat: Infinity,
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

  const headerText = "AI Mock Interview";

  // Handle deleting an interview
  const handleDelete = (id) => {
    setAlertConfig({
      isOpen: true,
      title: "Delete Interview",
      message: "Are you sure you want to delete this interview?",
      type: "warning",
      confirmText: "Delete",
      onConfirm: async () => {
        try {
          const response = await fetch(`${API_URL}/interviews/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${backendToken}`
            }
          });

          if (response.ok) {
            setPreviousInterviews((prev) =>
              prev.filter((interview) => interview.id !== id)
            );
          }
        } catch (error) {
          console.error('Error deleting interview:', error);
          setAlertConfig({
            isOpen: true,
            title: "Error",
            message: "Failed to delete interview",
            type: "error"
          });
        }
      }
    });
  };

  // Handle viewing an interview
  const handleViewInterview = async (id) => {
    router.push(`/dashboard/ai-interview?id=${id}&view=results`);
  };

  // Handle retaking an interview
  const handleRetake = (interviewId) => {
    setAlertConfig({
      isOpen: true,
      title: "Retake Interview",
      message: "Are you sure you want to retake this interview? This will create a new interview session.",
      type: "info",
      confirmText: "Start Retake",
      onConfirm: async () => {
        try {
          // Get the original interview details
          const response = await fetch(`${API_URL}/interviews/${interviewId}`, {
            headers: {
              'Authorization': `Bearer ${backendToken}`
            }
          });

          if (response.ok) {
            const { data: interview } = await response.json();
            // Open the start dialog with pre-filled data (will need to upload resume again)
            setShowStartDialog(true);
          }
        } catch (error) {
          console.error('Error preparing retake:', error);
          setAlertConfig({
            isOpen: true,
            title: "Error",
            message: "Failed to prepare interview retake. Please start a new interview instead.",
            type: "error"
          });
        }
      }
    });
  };

  // If interview is active, show interview interface
  if (interviewActive && interviewData) {
    return (
      <InterviewInterface
        interviewData={interviewData}
        onComplete={handleInterviewComplete}
        onClose={() => setInterviewActive(false)}
      />
    );
  }

  // If showing results
  if (showResults && results) {
    return (
      <InterviewResults
        results={results}
        onClose={handleCloseResults}
        onRetry={handleRetryInterview}
      />
    );
  }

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
                <IconRobot size={48} className="text-white" />
              </motion.div>
              <div>
                <motion.div className="flex items-baseline">
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent flex">
                    {headerText.split("").map((char, index) => (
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
                    Professional
                  </motion.span>
                </motion.div>
                <p className="text-gray-300 mt-2 text-lg">
                  Perfect your interview skills with our AI-powered mock
                  interviews. Practice for real-world scenarios, receive instant
                  feedback, and improve your confidence. Get ready to ace your
                  next interview with personalized questions tailored to your
                  target role and industry.
                </p>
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
                <IconMicrophone className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Voice Interaction</h3>
              <p className="text-gray-400 text-sm mt-1">
                Natural conversations with AI interviewers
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </motion.div>
              <h3 className="font-semibold text-white">Custom Templates</h3>
              <p className="text-gray-400 text-sm mt-1">
                Role-specific interview questions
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </motion.div>
              <h3 className="font-semibold text-white">Instant Feedback</h3>
              <p className="text-gray-400 text-sm mt-1">
                Detailed analysis and improvement tips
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
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </motion.div>
              <h3 className="font-semibold text-white">Progress Tracking</h3>
              <p className="text-gray-400 text-sm mt-1">
                Monitor improvements over time
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <motion.div
          variants={textReveal}
          initial="hidden"
          animate="visible"
          className="flex justify-between items-center mb-8"
        >
          <h2 className="text-2xl font-bold text-white">
            Your Previous Interviews
          </h2>

          <motion.button
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg"
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            animate="lightUp"
            onClick={() => setShowStartDialog(true)}
          >
            <IconPlus size={18} />
            Start New Interview
            <motion.div
              className="ml-1"
              animate={{ x: [0, 4, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <IconArrowRight size={18} />
            </motion.div>
          </motion.button>
        </motion.div>

        {/* Previous Interviews Grid */}
        {loading ? (
          <div className="flex flex-col justify-center items-center py-12">
            <motion.div
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            >
              <img src="/logo.png" alt="Loading..." className="w-12 h-12 object-contain" />
            </motion.div>
          </div>
        ) : previousInterviews.length === 0 ? (
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="text-center py-12 bg-neutral-900/50 rounded-xl border border-neutral-700"
          >
            <IconFilePlus className="mx-auto text-neutral-600 mb-4" size={64} />
            <h3 className="text-xl font-semibold text-white mb-2">
              No Previous Interviews
            </h3>
            <p className="text-neutral-400 mb-6">
              Start your first AI mock interview to get started
            </p>
            <motion.button
              className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-lg font-medium shadow-lg"
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={() => setShowStartDialog(true)}
            >
              Start Your First Interview
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {previousInterviews.map((interview) => (
              <motion.div
                key={interview.id}
                className="bg-gradient-to-br from-neutral-800/80 to-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700 overflow-hidden shadow-lg relative"
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                whileHover="hover"
                onMouseEnter={() => setHoveredInterview(interview.id)}
                onMouseLeave={() => setHoveredInterview(null)}
              >
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-semibold text-white text-lg">
                      {interview.title}
                    </h3>
                    <div className="bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded text-xs font-medium">
                      {interview.score}%
                    </div>
                  </div>

                  <div className="flex justify-between text-gray-400 text-sm mb-3">
                    <div className="flex items-center">
                      <IconCalendar size={16} className="mr-1" />
                      {interview.date}
                    </div>
                    <div className="flex items-center">
                      <IconClock size={16} className="mr-1" />
                      {interview.time}
                    </div>
                  </div>

                  <div className="flex items-center text-gray-400 text-sm">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Duration: {interview.duration}
                  </div>
                </div>

                {/* Action buttons that appear on hover */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent flex items-end justify-center p-4"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: hoveredInterview === interview.id ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex gap-2">
                    <motion.button
                      className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleRetake(interview.id)}
                    >
                      <IconRefresh size={16} />
                      <span className="ml-1 text-sm">Retake</span>
                    </motion.button>

                    <motion.button
                      className="flex items-center justify-center bg-cyan-600 hover:bg-cyan-700 text-white p-2 rounded-lg"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleViewInterview(interview.id)}
                    >
                      <IconEye size={16} />
                      <span className="ml-1 text-sm">View</span>
                    </motion.button>

                    <motion.button
                      className="flex items-center justify-center bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDelete(interview.id)}
                    >
                      <IconTrash size={16} />
                      <span className="ml-1 text-sm">Delete</span>
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            ))}

            {/* Create new interview card */}

          </motion.div>
        )}
      </div>

      {/* Interview Start Dialog */}
      <AnimatePresence>
        {showStartDialog && (
          <InterviewStartDialog
            onClose={() => setShowStartDialog(false)}
            onStartInterview={handleStartInterview}
          />
        )}
      </AnimatePresence>

      <AlertDialog
        {...alertConfig}
        onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

export default MockInterviewPage;


