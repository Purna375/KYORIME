"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";

import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  IconArrowRight,
  IconLoader2,
  IconSearch,
  IconLayoutGrid,
  IconLayoutList,
  IconSparkles,
} from "@tabler/icons-react";
import dynamic from "next/dynamic";

// Dynamically import the Tools component
const Tools = dynamic(() => import("./tools.jsx"), {
  loading: () => (
    <div className="flex flex-col items-center justify-center py-20">
      <motion.div
        initial={{ scale: 0.8, opacity: 0.5 }}
        animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
      >
        <img src="/logo.png" alt="Loading..." className="w-12 h-12 object-contain" />
      </motion.div>
    </div>
  )
});

function Aitools() {
  // State management
  const [loading, setLoading] = useState(false); // Remove artificial loading
  const [viewMode, setViewMode] = useState("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  // Animation values
  const pulseValue = useMotionValue(0);
  const pulseOpacity = useTransform(pulseValue, [0, 1], [0.4, 0.8]);
  const pulseScale = useTransform(pulseValue, [0, 0.5, 1], [1, 1.05, 1]);

  useEffect(() => {
    setMounted(true);
    // Remove the artificial setTimeout loading delay
  }, []);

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
    exit: {
      opacity: 0,
      transition: { staggerChildren: 0.05, staggerDirection: -1 },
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

  const text = "Kyorime AI Tools";

  // Handle tool filtering based on search term
  const filterTools = (tools) => {
    if (!searchTerm) return tools;
    return tools.filter(
      (tool) =>
        tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Loading state - removed artificial loading
  // if (loading) {
  //   return (
  //     <div className="flex flex-col items-center justify-center h-screen w-full bg-neutral-900">
  //       ...loading content removed...
  //     </div>
  //   );
  // }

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
                <IconSparkles size={48} className="text-white" />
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
                    Supercharged
                  </motion.span>
                </motion.div>
                <p className="text-gray-300 mt-2 text-lg">
                  Kyorime offers a suite of AI-driven tools designed to streamline
                  your academic and professional journey. Whether you're
                  building your career or prepping for interviews, our smart
                  assistants help you save time, improve quality, and stand out
                  from the competition.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search tools..."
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

              <div className="flex bg-neutral-800 rounded-lg border border-neutral-700 overflow-hidden">
                <motion.button
                  className={`p-2 ${viewMode === "grid"
                    ? "bg-neutral-700 text-cyan-400"
                    : "text-gray-400"
                    }`}
                  onClick={() => setViewMode("grid")}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <IconLayoutGrid size={18} />
                </motion.button>
                <motion.button
                  className={`p-2 ${viewMode === "list"
                    ? "bg-neutral-700 text-cyan-400"
                    : "text-gray-400"
                    }`}
                  onClick={() => setViewMode("list")}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <IconLayoutList size={18} />
                </motion.button>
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
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707M12 21v-1"
                  />
                </svg>
              </motion.div>
              <h3 className="font-semibold text-white">AI-Powered</h3>
              <p className="text-gray-400 text-sm mt-1">
                Cutting-edge machine learning technology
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
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </motion.div>
              <h3 className="font-semibold text-white">Time-Saving</h3>
              <p className="text-gray-400 text-sm mt-1">
                Accomplish more in less time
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
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </motion.div>
              <h3 className="font-semibold text-white">Customizable</h3>
              <p className="text-gray-400 text-sm mt-1">
                Tailor outputs to your specific needs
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
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </motion.div>
              <h3 className="font-semibold text-white">Career-Boosting</h3>
              <p className="text-gray-400 text-sm mt-1">
                Stand out in competitive job markets
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <motion.div variants={textReveal} initial="hidden" animate="visible">
          <h2 className="text-2xl font-bold text-white mb-6">
            Explore Our Tools
          </h2>
        </motion.div>

        {/* Integrate Tools component here */}
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-20">
            <motion.div
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            >
              <img src="/logo.png" alt="Loading..." className="w-12 h-12 object-contain" />
            </motion.div>
          </div>
        }>
          <Tools viewMode={viewMode} searchTerm={searchTerm} />
        </Suspense>
      </div>
    </div>
  );
}

export default Aitools;

