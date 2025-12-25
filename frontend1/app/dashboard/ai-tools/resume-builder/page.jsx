"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  IconBook2,
  IconPlus,
  IconTrash,
  IconArrowRight,
  IconPencil,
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
import { useApi } from "@/utils/api";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";

function ResumeBuilder() {
  // State for resumes, loading and error handling
  const [resumes, setResumes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const router = useRouter();
  const { user } = useAuth();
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
    if (mounted && user) {
      fetchResumes();
    } else if (mounted && !user) {
      setIsLoading(false);
    }
  }, [mounted, user]);

  // Fetch all resumes for the authenticated user
  const fetchResumes = async () => {
    setIsLoading(true);
    try {
      const userId = user?.id || 'guest';
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/resume/user/${userId}`
      );
      const data = await response.json();

      if (data.success) {
        setResumes(data.resumes || []);
      } else {
        setResumes([]);
      }
    } catch (err) {
      console.error("Error fetching resumes:", err);
      setError("Failed to load your resumes. Please try again later.");
      setResumes([]);
    } finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    }
  };

  // Handle delete resume
  const handleDelete = async (e, id) => {
    e.stopPropagation();
    e.preventDefault();

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/resume/${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (data.success) {
        setResumes((prevResumes) =>
          prevResumes.filter((resume) => resume.id !== id)
        );
        setDeleteConfirm(null);
      } else {
        alert("Failed to delete resume");
      }
    } catch (err) {
      console.error("Error deleting resume:", err);
      setError("Failed to delete resume. Please try again.");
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
    e.stopPropagation();
    setDeleteConfirm(null);
  };


  // Handle card click to navigate to preview page
  const handleCardClick = (id) => {
    router.push(`/dashboard/ai-tools/resume-builder/preview/${id}`);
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

  // Handle search
  const filteredResumes = resumes.filter(resume => 
    resume.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle sorting
  const sortedResumes = [...filteredResumes].sort((a, b) => {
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

  const resumeCardVariants = {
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

  // Staggered entrance for the heading text
  const letterAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { 
        delay: i * 0.04,
        type: "spring",
        stiffness: 200,
        damping: 20
      }
    })
  };

  // Loading state while fetching resumes
  if (isLoading) {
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
          <span className="text-cyan-400">Kalki</span> Resume Builder
        </motion.p>
      </div>
    );
  }

  // If not signed in, show sign in message (allow guest users to proceed)
  // Commenting out sign-in check to allow guest users
  /*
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
            Unlock AI-Powered Resume Building
          </motion.h2>
          <motion.p
            className="text-gray-300 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            Please sign in to create and manage your professional resumes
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
  */

  const headerText = "Resume Builder";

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
                  Create professional, ATS-optimized resumes in minutes
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search resumes..."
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
              <h3 className="font-semibold text-white">AI Templates</h3>
              <p className="text-gray-400 text-sm mt-1">Professionally designed templates</p>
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
              <h3 className="font-semibold text-white">Easy Editing</h3>
              <p className="text-gray-400 text-sm mt-1">Intuitive drag-and-drop interface</p>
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
              <p className="text-gray-400 text-sm mt-1">Create resumes in minutes, not hours</p>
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
              <h3 className="font-semibold text-white">Export Options</h3>
              <p className="text-gray-400 text-sm mt-1">Download as PDF, DOCX, or share link</p>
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

        {/* Resume content area */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <motion.h2 
              className="text-2xl font-bold text-white"
              variants={textReveal}
              initial="hidden"
              animate="visible"
            >
              Your Resumes
              {sortedResumes.length > 0 && (
                <span className="ml-2 text-sm font-medium text-gray-400">
                  ({sortedResumes.length})
                </span>
              )}
            </motion.h2>
            {sortedResumes.length > 0 && (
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
            <Link href="/dashboard/ai-tools/resume-builder/create">
              <motion.button
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg"
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                animate="lightUp"
              >
                <IconPlus size={18} />
                Create New Resume
                <motion.div
                  className="ml-1"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <IconArrowRight size={18} />
                </motion.div>
              </motion.button>
            </Link>
          </motion.div>
        </div>

        {/* Sort options forions for list view */}
        {viewMode === 'list' && (
          <motion.div 
            className="grid grid-cols-3 text-sm text-gray-400 px-4 py-2 border-b border-neutral-700 mb-2 rounded-t-lg bg-neutral-800"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <button 
              className="flex items-center font-medium hover:text-cyan-400 transition-colors"
              onClick={() => handleSortToggle('title')}
            >
              Name
              <span className="ml-1">
                {sortBy === 'title' && (sortOrder === 'asc' ? '↑' : '↓')}
              </span>
            </button>
            <button 
              className="flex items-center font-medium hover:text-cyan-400 transition-colors"
              onClick={() => handleSortToggle('updatedAt')}
            >
              Last Updated
              <span className="ml-1">
                {sortBy === 'updatedAt' && (sortOrder === 'asc' ? '↑' : '↓')}
              </span>
            </button>
            <button 
              className="flex items-center font-medium hover:text-cyan-400 transition-colors"
              onClick={() => handleSortToggle('createdAt')}
            >
              Created
              <span className="ml-1">
                {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
              </span>
            </button>
          </motion.div>
        )}

        {/* No resumes yet */}
        {sortedResumes.length === 0 && (
          <motion.div 
            className="text-center py-16 bg-neutral-800/50 border border-neutral-700 rounded-2xl shadow-xl"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
          >
            <motion.div 
              className="w-20 h-20 mx-auto mb-6 text-cyan-400 opacity-60"
              animate={{ 
                opacity: [0.4, 0.8, 0.4],
                scale: [1, 1.05, 1],
              }}
              transition={{ 
                repeat: Infinity, 
                duration: 3
              }}
            >
              <IconBook2 size={80} />
            </motion.div>
            <h3 className="text-xl font-semibold text-white mb-2">No resumes yet</h3>
            <p className="text-gray-400 max-w-md mx-auto mb-6">
              {searchTerm ? 
                `No resumes found matching "${searchTerm}". Try a different search term.` : 
                "Create your first resume to showcase your skills and experience"
              }
            </p>
            <Link href="/dashboard/ai-tools/resume-builder/create-resume">
              <motion.button
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg mx-auto"
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
              >
                <IconPlus size={18} />
                Create Your First Resume
              </motion.button>
            </Link>
          </motion.div>
        )}

        {/* Resume Grid View */}
        {sortedResumes.length > 0 && viewMode === 'grid' && (
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {sortedResumes.map((resume, index) => (
              <motion.div
                key={resume.id}
                className="relative bg-neutral-800 rounded-xl border border-neutral-700 overflow-hidden shadow-xl group"
                variants={resumeCardVariants}
                custom={index}
                whileHover="hover"
                whileTap="tap"
                layoutId={`resume-${resume.id}`}
              >
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  layout
                />
                
                <div 
                  className="p-5 cursor-pointer h-full flex flex-col"
                  onClick={() => handleCardClick(resume.id)}
                >
                  <div className="flex-1">
                    <div className="flex justify-between mb-2">
                      <span className="text-xs font-medium text-gray-400">
                        Last updated: {formatDate(resume.updatedAt)}
                      </span>
                      <div className="flex gap-2">
                        {deleteConfirm === resume.id ? (
                          <div 
                            ref={deleteModalRef}
                            className="flex items-center space-x-2 bg-neutral-700 rounded-lg px-2 py-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-xs text-white">Delete?</span>
                            <motion.button
                              className="text-red-400 hover:text-red-300"
                              onClick={(e) => handleDelete(e, resume.id)}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </motion.button>
                            <motion.button
                              className="text-gray-400 hover:text-gray-200"
                              onClick={(e) => cancelDelete(e)}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </motion.button>
                          </div>
                        ) : (
                          <motion.button
                            className="text-gray-500 hover:text-red-400 transition-colors"
                            onClick={(e) => showDeleteConfirmation(e, resume.id)}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <IconTrash size={16} />
                          </motion.button>
                        )}
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-white mb-2 truncate group-hover:text-cyan-300 transition-colors">
                      {resume.title}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        resume.status === 'complete' ? 'bg-green-500/20 text-green-400' : 
                        resume.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' : 
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {resume.status === 'complete' ? 'Complete' : 
                         resume.status === 'draft' ? 'Draft' : 'In Progress'}
                      </span>
                      {resume.isAtsOptimized && (
                        <span className="px-2 py-1 rounded text-xs font-medium bg-purple-500/20 text-purple-400">
                          ATS Optimized
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-neutral-700">
                    <motion.div
                      className="flex justify-between items-center"
                      initial={{ opacity: 0.8 }}
                      whileHover={{ opacity: 1 }}
                    >
                      <span className="text-sm text-gray-400">
                        {resume.jobTitle || 'No job title specified'}
                      </span>
                      <motion.div
                        className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full p-1"
                        initial={{ scale: 0.8 }}
                        animate={{ scale: [0.8, 1.1, 0.9], rotate: [0, 5, 0] }}
                        transition={{ duration: 0.3 }}
                      >
                        <IconArrowRight size={16} className="text-white" />
                      </motion.div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Resume List View */}
        {sortedResumes.length > 0 && viewMode === 'list' && (
          <motion.div
            className="bg-neutral-800/50 rounded-xl border border-neutral-700 overflow-hidden shadow-xl"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {sortedResumes.map((resume, index) => (
              <motion.div
                key={resume.id}
                className="border-b last:border-b-0 border-neutral-700 group"
                variants={listItemVariants}
                custom={index}
                whileHover="hover"
                exit="exit"
              >
                <div 
                  className="px-4 py-3 flex items-center cursor-pointer hover:bg-neutral-700/50 transition-colors"
                  onClick={() => handleCardClick(resume.id)}
                >
                  <div className="flex-grow grid grid-cols-3">
                    <div className="truncate">
                      <h3 className="font-medium text-white group-hover:text-cyan-300 transition-colors truncate max-w-xs">
                        {resume.title}
                      </h3>
                      <p className="text-xs text-gray-400 truncate max-w-xs">
                        {resume.jobTitle || 'No job title specified'}
                      </p>
                    </div>
                    
                    <div className="text-sm text-gray-400">
                      {formatDate(resume.updatedAt)}
                    </div>
                    
                    <div className="text-sm text-gray-400">
                      {new Date(resume.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 ml-4">
                    <div className="flex gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        resume.status === 'complete' ? 'bg-green-500/20 text-green-400' : 
                        resume.status === 'draft' ? 'bg-yellow-500/20 text-yellow-400' : 
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {resume.status === 'complete' ? 'Complete' : 
                         resume.status === 'draft' ? 'Draft' : 'In Progress'}
                      </span>
                      {resume.isAtsOptimized && (
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400">
                          ATS
                        </span>
                      )}
                    </div>
                    
                    {deleteConfirm === resume.id ? (
                      <div 
                        ref={deleteModalRef}
                        className="flex items-center space-x-2 bg-neutral-700 rounded-lg px-2 py-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="text-xs text-white">Delete?</span>
                        <motion.button
                          className="text-red-400 hover:text-red-300"
                          onClick={(e) => handleDelete(e, resume.id)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </motion.button>
                        <motion.button
                          className="text-gray-400 hover:text-gray-200"
                          onClick={(e) => cancelDelete(e)}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </motion.button>
                      </div>
                    ) : (
                      <motion.button
                        className="text-gray-500 hover:text-red-400 transition-colors"
                        onClick={(e) => showDeleteConfirmation(e, resume.id)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <IconTrash size={16} />
                      </motion.button>
                    )}
                    
                    <motion.div
                      className="text-gray-400 group-hover:text-cyan-400"
                      initial={{ x: 0 }}
                      whileHover={{ x: 3 }}
                    >
                      <IconArrowRight size={16} />
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Floating create button for mobile */}
      <div className="sm:hidden fixed bottom-6 right-6">
        <Link href="/dashboard/ai-tools/resume-builder/create-resume">
          <motion.button
            className="w-14 h-14 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-xl flex items-center justify-center"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            animate={{ 
              boxShadow: ["0 0 0 rgba(0, 200, 255, 0)", "0 0 20px rgba(0, 200, 255, 0.7)", "0 0 0 rgba(0, 200, 255, 0)"] 
            }}
            transition={{ boxShadow: { duration: 2, repeat: Infinity } }}
          >
            <IconPlus size={24} />
          </motion.button>
        </Link>
      </div>
    </div>
  );
}

export default ResumeBuilder;
