"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  IconFileText,
  IconPlus,
  IconLoader2,
  IconTrash,
  IconBuilding,
  IconBriefcase,
  IconCalendar,
  IconPencil,
  IconEye,
  IconArrowRight,
  IconTemplate,
  IconClock,
  IconDownload,
  IconLayoutGrid,
  IconLayoutList,
} from "@tabler/icons-react";
import { SiRoboflow } from "react-icons/si";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
// removed custom API client; using backend REST endpoints directly
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";

function CoverLetterBuilder() {
  // State for letters, loading and error handling
  const [letters, setLetters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const router = useRouter();
  const { user, loading } = useAuth();
  const [hoveredCard, setHoveredCard] = useState(null);
  const deleteModalRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // grid or list view
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [sortBy, setSortBy] = useState("updatedAt"); // updatedAt, title, createdAt
  const [sortOrder, setSortOrder] = useState("desc"); // asc, desc
  const searchInputRef = useRef(null);

  // Create a pulse animation effect
  const pulseValue = useMotionValue(0);
  const pulseOpacity = useTransform(pulseValue, [0, 1], [0.4, 0.8]);
  const pulseScale = useTransform(pulseValue, [0, 0.5, 1], [1, 1.05, 1]);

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

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !loading && user) {
      fetchCoverLetters();
    } else if (mounted && !loading && !user) {
      setIsLoading(false);
    }
  }, [mounted, loading, user]);

  // Fetch all cover letters for the authenticated user
  const fetchCoverLetters = async () => {
    setIsLoading(true);
    try {
      const uid = user?.id || 'guest';
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/cover-letter/user/${uid}`);
      const data = await res.json();
      if (data.success) {
        setLetters((data.covers || []).map(c => ({
          id: c.id,
          title: c.title,
          company: c.company_name,
          job_title: c.job_description ? c.job_description.split('\n')[0] : undefined,
          content: c.content,
          createdAt: c.created_at,
          updatedAt: c.updated_at,
        })));
      } else {
        setLetters([]);
      }
    } catch (err) {
      console.error("Error fetching cover letters:", err);
      setError("Failed to load your cover letters. Please try again later.");
    } finally {
      // Add a slight delay before removing loading state to show the animation
      setTimeout(() => {
        setIsLoading(false);
      }, 800);
    }
  };

  // Handle clicking outside to close delete confirmation
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        deleteModalRef.current &&
        !deleteModalRef.current.contains(e.target) &&
        deleteConfirm !== null
      ) {
        setDeleteConfirm(null);
      }
    };

    if (deleteConfirm !== null) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [deleteConfirm]);

  // Show delete confirmation
  const showDeleteConfirmation = (e, id) => {
    e.stopPropagation();
    setDeleteConfirm(id);
  };

  // Cancel delete
  const cancelDelete = (e) => {
    if (e) e.stopPropagation();
    setDeleteConfirm(null);
  };

  // Delete a cover letter
  const handleDelete = async (e, id) => {
    e.stopPropagation();
    e.preventDefault();

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/cover-letter/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setLetters((prev) => prev.filter((item) => item.id !== id));
        setDeleteConfirm(null);
      } else {
        throw new Error(data.error || 'delete failed');
      }
    } catch (err) {
      console.error("Error deleting cover letter:", err);
      setError("Failed to delete cover letter. Please try again.");
    }
  };

  // Handle card click to navigate to edit page
  const handleCardClick = (id) => {
    router.push(`/dashboard/ai-tools/cover-letter-generator/${id}`);
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  };

  // Truncate text for display
  const truncateText = (text, maxLength = 100) => {
    if (!text) return "";
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  // Handle search
  const filteredLetters = letters.filter(letter => 
    letter.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (letter.company && letter.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (letter.job_title && letter.job_title.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Handle sorting
  const sortedLetters = [...filteredLetters].sort((a, b) => {
    if (sortBy === "title") {
      return sortOrder === "asc" 
        ? a.title.localeCompare(b.title)
        : b.title.localeCompare(a.title);
    } else {
      // For dates
      return sortOrder === "asc"
        ? new Date(a[sortBy]) - new Date(b[sortBy])
        : new Date(b[sortBy]) - new Date(a[sortBy]);
    }
  });

  // Toggle sort order
  const handleSortToggle = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    },
    exit: { 
      opacity: 0,
      transition: { staggerChildren: 0.05, staggerDirection: -1 }
    }
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -50 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        type: "spring", 
        stiffness: 100,
        damping: 15
      }
    }
  };

  const featureCardVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { 
        type: "spring", 
        stiffness: 200,
        damping: 20
      }
    },
    hover: {
      scale: 1.05,
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)",
      transition: { duration: 0.2 }
    }
  };

  const letterCardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: (i) => ({
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { 
        delay: i * 0.05,
        type: "spring", 
        stiffness: 150,
        damping: 20
      }
    }),
    hover: {
      y: -5,
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
      backgroundColor: "rgb(38, 38, 38)",
      borderColor: "rgb(0, 220, 255)",
      transition: { 
        y: { type: "spring", stiffness: 300 },
        boxShadow: { duration: 0.2 }
      }
    },
    tap: { scale: 0.98 },
    exit: { 
      opacity: 0, 
      scale: 0.8, 
      transition: { duration: 0.2 }
    }
  };

  const listItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: { 
        delay: i * 0.03,
        duration: 0.3
      }
    }),
    hover: {
      backgroundColor: "rgb(38, 38, 38)",
      transition: { duration: 0.1 }
    },
    exit: { 
      opacity: 0, 
      x: -10, 
      transition: { duration: 0.2 }
    }
  };

  const buttonVariants = {
    hover: { 
      scale: 1.05,
      transition: { duration: 0.2 }
    },
    tap: { scale: 0.95 },
    lightUp: {
      boxShadow: ["0 0 0 rgba(0, 200, 255, 0)", "0 0 20px rgba(0, 200, 255, 0.7)", "0 0 0 rgba(0, 200, 255, 0)"],
      transition: { duration: 1.5, repeat: Infinity }
    }
  };

  const loaderCircleVariants = {
    hidden: { opacity: 0, rotate: 0 },
    visible: { 
      opacity: 1,
      rotate: 360,
      transition: { 
        duration: 1.5,
        ease: "linear",
        repeat: Infinity
      }
    }
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  const textReveal = {
    hidden: { opacity: 0, y: 100 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { 
        type: "spring",
        stiffness: 50,
        damping: 20
      }
    }
  };

  // Loading state while auth is loading or fetching cover letters
  if (loading || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full bg-neutral-900">
        <div className="relative">
          <motion.div 
            className="w-24 h-24 border-4 border-gray-700 rounded-full"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          />
          <motion.div 
            className="w-24 h-24 border-4 border-transparent border-t-cyan-500 rounded-full absolute top-0 left-0"
            variants={loaderCircleVariants}
            initial="hidden"
            animate="visible"
          />
          <motion.div
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-cyan-400"
            initial={{ scale: 0 }}
            animate={{ 
              scale: [0, 1.2, 1],
              rotate: [0, 20, 0]
            }}
            transition={{ 
              scale: { duration: 0.6, ease: "easeOut" },
              rotate: { duration: 0.6, ease: "easeOut" }
            }}
          >
            <SiRoboflow className="text-5xl" />
          </motion.div>
        </div>
        <motion.p
          className="mt-6 text-lg text-gray-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          <span className="text-cyan-400">Kalki</span> Cover Letter Generator
        </motion.p>
      </div>
    );
  }

  // If not signed in, show sign in message
  if (!user) {
    return (
      <motion.div 
        className="flex flex-col items-center justify-center h-screen p-8 bg-neutral-900"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-10 rounded-2xl shadow-2xl text-center max-w-md border border-neutral-700"
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 100,
            damping: 15
          }}
        >
          <motion.div
            className="mb-6 text-cyan-400 mx-auto"
            animate={{ 
              rotate: [0, 10, -10, 10, 0],
              scale: [1, 1.2, 1]
            }}
            transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
          >
            <SiRoboflow className="text-6xl mx-auto" />
          </motion.div>
          <motion.h2
            className="text-2xl font-bold mb-4 text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            Unlock AI-Powered Cover Letters
          </motion.h2>
          <motion.p
            className="text-gray-300 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            Please sign in to create and manage your personalized cover letters
          </motion.p>
          <motion.button
            className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-3 rounded-lg font-medium shadow-lg"
            whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(0, 200, 255, 0.7)" }}
            whileTap={{ scale: 0.98 }}
          >
            Sign In to Continue
          </motion.button>
        </motion.div>
      </motion.div>
    );
  }

  const headerText = "Cover Letter Generator";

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
                  ease: "easeInOut"
                }}
              >
                <SiRoboflow className="text-4xl text-white" />
              </motion.div>
              <div>
                <div className="flex items-baseline">
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent">
                    {headerText}
                  </h1>
                  <motion.span 
                    className="ml-3 text-xs uppercase tracking-wider font-bold bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded"
                    animate={{
                      backgroundColor: ["rgba(6, 182, 212, 0.2)", "rgba(6, 182, 212, 0.4)", "rgba(6, 182, 212, 0.2)"]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    AI Powered
                  </motion.span>
                </div>
                <p className="text-gray-300 mt-2 text-lg">
                  Create impactful, personalized cover letters in minutes
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search cover letters..."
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
                    color: isSearchFocused ? "rgba(6, 182, 212, 1)" : "rgba(156, 163, 175, 1)"
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </motion.span>
              </div>

              <div className="flex bg-neutral-800 rounded-lg border border-neutral-700 overflow-hidden">
                <motion.button
                  className={`p-2 ${viewMode === 'grid' ? 'bg-neutral-700 text-cyan-400' : 'text-gray-400'}`}
                  onClick={() => setViewMode('grid')}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <IconLayoutGrid size={18} />
                </motion.button>
                <motion.button
                  className={`p-2 ${viewMode === 'list' ? 'bg-neutral-700 text-cyan-400' : 'text-gray-400'}`}
                  onClick={() => setViewMode('list')}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <IconLayoutList size={18} />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Feature Cards */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              variants={featureCardVariants}
              whileHover="hover"
            >
              <motion.div 
                className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center mb-3 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconTemplate size={20} />
              </motion.div>
              <h3 className="font-semibold text-white">Smart Templates</h3>
              <p className="text-gray-400 text-sm mt-1">Industry-specific formats</p>
            </motion.div>

            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              variants={featureCardVariants}
              whileHover="hover"
            >
              <motion.div 
                className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconPencil size={20} />
              </motion.div>
              <h3 className="font-semibold text-white">Custom Tailoring</h3>
              <p className="text-gray-400 text-sm mt-1">Job-specific customization</p>
            </motion.div>

            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              variants={featureCardVariants}
              whileHover="hover"
            >
              <motion.div 
                className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mb-3 text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconClock size={20} />
              </motion.div>
              <h3 className="font-semibold text-white">Time-Saving</h3>
              <p className="text-gray-400 text-sm mt-1">Create in minutes, not hours</p>
            </motion.div>

            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              variants={featureCardVariants}
              whileHover="hover"
            >
              <motion.div 
                className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mb-3 text-green-400 group-hover:bg-green-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconDownload size={20} />
              </motion.div>
              <h3 className="font-semibold text-white">Easy Export</h3>
              <p className="text-gray-400 text-sm mt-1">Download as PDF or DOCX</p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Error message if any */}
        <AnimatePresence>
          {error && (
            <motion.div 
              className="bg-gradient-to-r from-red-500/90 to-red-600/90 backdrop-blur-sm text-white p-4 rounded-xl mb-6 flex items-center justify-between"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
              <motion.button 
                className="text-white hover:text-red-200"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setError(null)}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cover Letter content area */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <motion.h2 
              className="text-2xl font-bold text-white"
              variants={textReveal}
              initial="hidden"
              animate="visible"
            >
              Your Cover Letters
              {sortedLetters.length > 0 && (
                <span className="ml-2 text-sm font-medium text-gray-400">
                  ({sortedLetters.length})
                </span>
              )}
            </motion.h2>
            {sortedLetters.length > 0 && (
              <motion.p 
                className="text-gray-400 text-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Sorted by {sortBy === "title" ? "name" : "last updated"} {sortOrder === "asc" ? "↑" : "↓"}
              </motion.p>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Link href="/dashboard/ai-tools/cover-letter-generator/create">
              <motion.button
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg"
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                animate="lightUp"
              >
                <IconPlus size={18} />
                Create New Cover Letter
                <motion.div
                  className="ml-1"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    <IconArrowRight size={14} />
                  </motion.div>
                </motion.button>
              </Link>
            </motion.div>
          </div>

          {/* Empty state if no cover letters */}
          {sortedLetters.length === 0 ? (
            <motion.div 
              className="flex flex-col items-center justify-center h-96 bg-neutral-800/50 backdrop-blur-sm border border-neutral-700 rounded-2xl p-6 text-center"
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.5 }}
            >
              <motion.div
                className="w-20 h-20 mb-6 bg-neutral-700/50 rounded-full flex items-center justify-center text-gray-400"
                animate={{ 
                  scale: [1, 1.05, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
              >
                <IconFileText size={32} />
              </motion.div>
              <h3 className="text-xl font-semibold text-white mb-2">No Cover Letters Yet</h3>
              <p className="text-gray-400 mb-8 max-w-md">
                Create your first AI-powered cover letter to stand out from the competition and land your dream job.
              </p>
              <Link href="/dashboard/ai-tools/cover-letter-generator/create">
                <motion.button
                  className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-medium shadow-xl"
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 0 25px rgba(0, 200, 255, 0.5)"
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <IconPlus size={20} />
                  Create Your First Cover Letter
                  <motion.div
                    className="ml-1"
                    animate={{ x: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    <IconArrowRight size={16} />
                  </motion.div>
                </motion.button>
              </Link>
            </motion.div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === "grid" && (
                <motion.div 
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                >
                  {sortedLetters.map((letter, index) => (
                    <motion.div
                      key={letter.id}
                      className="bg-neutral-800/70 backdrop-blur-sm border border-neutral-700 rounded-xl overflow-hidden shadow-lg cursor-pointer relative group"
                      onClick={() => handleCardClick(letter.id)}
                      variants={letterCardVariants}
                      custom={index}
                      whileHover="hover"
                      whileTap="tap"
                      layout
                      onMouseEnter={() => setHoveredCard(letter.id)}
                      onMouseLeave={() => setHoveredCard(null)}
                    >
                      <div className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-lg flex items-center justify-center text-cyan-400">
                              <IconFileText size={20} />
                            </div>
                            <div className="ml-3">
                              <h3 className="font-semibold text-white line-clamp-1">
                                {letter.title}
                              </h3>
                              <div className="text-xs text-gray-400 flex items-center">
                                <IconCalendar size={12} className="mr-1" /> 
                                {formatDate(letter.updatedAt || letter.createdAt)}
                              </div>
                            </div>
                          </div>
                          
                          <motion.button
                            className="text-gray-400 hover:text-red-400 focus:outline-none"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                           
                            onClick={(e) => {e.stopPropagation(); 
                              showDeleteConfirmation(e, letter.id)}}
                          >
                            <IconTrash size={18} />
                            <span className="sr-only">Delete</span>
                          </motion.button>
                        </div>
                        
                        {letter.company && (
                          <div className="flex items-center text-sm text-gray-300 mb-1">
                            <IconBuilding size={16} className="mr-2 text-gray-400" />
                            <span className="line-clamp-1">{letter.company}</span>
                          </div>
                        )}
                        
                        {letter.job_title && (
                          <div className="flex items-center text-sm text-gray-300 mb-2">
                            <IconBriefcase size={16} className="mr-2 text-gray-400" />
                            <span className="line-clamp-1">{letter.job_title}</span>
                          </div>
                        )}
                        
                        <div className="mt-3 border-t border-neutral-700 pt-3">
                          <p className="text-gray-400 text-sm line-clamp-3">
                            {truncateText(letter.content, 120)}
                          </p>
                        </div>
                      </div>
                      
                      <AnimatePresence>
                        {deleteConfirm === letter.id && (
                          <motion.div 
                            ref={deleteModalRef}
                            className="absolute inset-0 bg-neutral-900/95 backdrop-blur-sm flex flex-col items-center justify-center p-5 z-20"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={(e) => e.stopPropagation()} // Prevent clicks from reaching the card
                          >
                            <p className="text-white text-center mb-4">Are you sure you want to delete this cover letter?</p>
                            <div className="flex gap-3">
                              <motion.button
                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={(e) => handleDelete(e, letter.id)}
                              >
                                Delete
                              </motion.button>
                              <motion.button
                                className="bg-neutral-700 hover:bg-neutral-600 text-white px-4 py-2 rounded-lg"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={(e) => cancelDelete(e)}
                              >
                                Cancel
                              </motion.button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      
                      <motion.div 
                        className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-cyan-500/20 to-transparent h-1"
                        initial={{ scaleX: 0 }}
                        animate={{ 
                          scaleX: hoveredCard === letter.id ? 1 : 0,
                          transition: { duration: 0.3 }
                        }}
                      />
                    
                    </motion.div>
                  ))}
                </motion.div>
              )}
              
              {/* List View */}
              {viewMode === "list" && (
                <div className="mt-6">
                  <div className="bg-neutral-800/70 backdrop-blur-sm border border-neutral-700 rounded-xl overflow-hidden">
                    <div className="grid grid-cols-12 gap-2 px-4 py-3 bg-neutral-800 text-sm font-medium text-gray-400 border-b border-neutral-700">
                      <div className="col-span-5 md:col-span-4 flex items-center gap-1 cursor-pointer" onClick={() => handleSortToggle("title")}>
                        <span>Title</span>
                        {sortBy === "title" && (
                          <span className="text-cyan-400">
                            {sortOrder === "asc" ? " ↑" : " ↓"}
                          </span>
                        )}
                      </div>
                      <div className="hidden md:flex md:col-span-3 items-center">Company</div>
                      <div className="col-span-4 md:col-span-3 flex items-center">Job Title</div>
                      <div className="col-span-2 md:col-span-1 flex items-center gap-1 cursor-pointer" onClick={() => handleSortToggle("updatedAt")}>
                        <span>Updated</span>
                        {sortBy === "updatedAt" && (
                          <span className="text-cyan-400">
                            {sortOrder === "asc" ? " ↑" : " ↓"}
                          </span>
                        )}
                      </div>
                      <div className="col-span-1 flex items-center justify-end">Actions</div>
                    </div>
                    
                    <motion.div
                      variants={containerVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                    >
                      {sortedLetters.map((letter, index) => (
                        <motion.div 
                          key={letter.id}
                          className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-neutral-700 hover:bg-neutral-700/30 cursor-pointer"
                          onClick={() => handleCardClick(letter.id)}
                          variants={listItemVariants}
                          custom={index}
                          whileHover="hover"
                        >
                          <div className="col-span-5 md:col-span-4 flex items-center">
                            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded flex items-center justify-center text-cyan-400 mr-3">
                              <IconFileText size={16} />
                            </div>
                            <span className="text-white line-clamp-1 font-medium">{letter.title}</span>
                          </div>
                          <div className="hidden md:flex md:col-span-3 items-center text-gray-300">
                            {letter.company ? (
                              <span className="line-clamp-1">{letter.company}</span>
                            ) : (
                              <span className="text-gray-500 italic">Not specified</span>
                            )}
                          </div>
                          <div className="col-span-4 md:col-span-3 flex items-center text-gray-300">
                            {letter.job_title ? (
                              <span className="line-clamp-1">{letter.job_title}</span>
                            ) : (
                              <span className="text-gray-500 italic">Not specified</span>
                            )}
                          </div>
                          <div className="col-span-2 md:col-span-1 flex items-center text-gray-400 text-sm">
                            {formatDate(letter.updatedAt || letter.createdAt)}
                          </div>
                          <div className="col-span-1 flex items-center justify-end gap-1">
                           
                            <motion.button
                              className="text-gray-400 hover:text-red-400 p-1"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent card click event
                                showDeleteConfirmation(e, letter.id);
                              }}
                            >
                              <IconTrash size={16} />
                            </motion.button>
                            
                            <AnimatePresence>
                              {deleteConfirm === letter.id && (
                                <motion.div 
                                  ref={deleteModalRef}
                                  className="absolute right-8 bg-neutral-900 border border-neutral-700 rounded-lg shadow-xl p-4 z-20"
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.9 }}
                                  onClick={(e) => e.stopPropagation()} // Prevent clicks from reaching the row
                                >
                                  <p className="text-white text-sm mb-3">Delete this cover letter?</p>
                                  <div className="flex gap-2">
                                    <motion.button
                                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-sm rounded"
                                      whileHover={{ scale: 1.05 }}
                                      whileTap={{ scale: 0.95 }}
                                      onClick={(e) => handleDelete(e, letter.id)}
                                    >
                                      Delete
                                    </motion.button>
                                    <motion.button
                                      className="bg-neutral-700 hover:bg-neutral-600 text-white px-3 py-1 text-sm rounded"
                                      whileHover={{ scale: 1.05 }}
                                      whileTap={{ scale: 0.95 }}
                                      onClick={(e) => cancelDelete(e)}
                                    >
                                      Cancel
                                    </motion.button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
  );
}

export default CoverLetterBuilder;
