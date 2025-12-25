"use client";
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SiRoboflow } from "react-icons/si";
import { useRouter } from "next/navigation";
import {
  IconArrowRight,
  IconBolt,
  IconStar,
  IconTrendingUp,
} from "@tabler/icons-react";
import {
  IconFileText,
  IconPresentation,
  IconSearch,
  IconMail,
  IconMicrophone,
} from "@tabler/icons-react";

const Tools = ({ viewMode = "grid", searchTerm = "" }) => {
  const [hoveredCard, setHoveredCard] = useState(null);
  const [loadingTool, setLoadingTool] = useState(null);
  const [filteredTools, setFilteredTools] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const toolsContainerRef = useRef(null);

  // Initialize router
  const router = useRouter();

  // Enhanced tools data with categories and badges
  const tools = [
    {
      name: "Portfolio Website Generator",
      description:
        "Creates a personal portfolio website automatically.",
      link: "/dashboard/ai-tools/portfolio-builder",
      icon: <IconPresentation size={24} />,
      category: "Career",
      badge: "New",
      badgeColor: "bg-cyan-500",
      animation: "scale",
    },
    {
      name: "Project Idea Generator",
      description:
        "Suggests role-relevant project ideas using AI.",
      link: "/dashboard/ai-tools/project-idea-generator",
      icon: <IconBolt size={24} />,
      category: "Career",
      badge: "",
      animation: "typewriter",
    },
    {
      name: "AI Resume Builder",
      description:
        "Generate professional, tailored resumes in seconds with smart formatting and keyword optimization.",
      link: "/dashboard/ai-tools/resume-builder",
      icon: <IconFileText size={24} />,
      category: "Career",
      badge: "Popular",
      badgeColor: "bg-purple-500",
      animation: "typewriter",
    },
    {
      name: "AI Presentation Builder",
      description:
        "Instantly turn ideas into stunning slide decks using AI-powered visual storytelling.",
      link: "/dashboard/ai-tools/presentation-builder",
      icon: <IconPresentation size={24} />,
      category: "Content",
      badge: "New",
      badgeColor: "bg-cyan-500",
      animation: "slide",
    },
    {
      name: "AI Cover Letter Generator",
      description:
        "Write personalized cover letters that match your resume and job role instantly.",
      link: "/dashboard/ai-tools/cover-letter-generator",
      icon: <IconMail size={24} />,
      category: "Career",
      badge: "",
      animation: "rotate",
    },
    
    {
      name: "Job Description Analyzer",
      description:
        "Reads a job JD → shows required skills, keywords, responsibilities.",
      link: "/dashboard/ai-tools/jd-analyzer",
      icon: <IconSearch size={24} />,
      category: "Career",
      badge: "Hot",
      badgeColor: "bg-red-500",
      animation: "rotate",
    },
  ];

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.1,
      },
    },
  };

  const gridCardVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
    exit: {
      y: 20,
      opacity: 0,
      transition: { duration: 0.2 },
    },
  };

  const listCardVariants = {
    hidden: { x: -50, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
    exit: {
      x: -20,
      opacity: 0,
      transition: { duration: 0.2 },
    },
  };

  const shimmerEffect = {
    hidden: { x: "-100%" },
    visible: {
      x: "100%",
      transition: {
        repeat: Infinity,
        repeatType: "loop",
        duration: 2,
        ease: "linear",
      },
    },
  };

  const categoryButtonVariants = {
    inactive: {
      scale: 1,
      backgroundColor: "rgba(17, 24, 38, 0.8)",
      borderColor: "rgba(59, 130, 246, 0.2)",
    },
    active: {
      scale: 1.05,
      backgroundColor: "rgba(6, 182, 212, 0.2)",
      borderColor: "rgba(6, 182, 212, 0.8)",
    },
    hover: {
      scale: 1.08,
      backgroundColor: "rgba(6, 182, 212, 0.15)",
      transition: { type: "spring", stiffness: 400, damping: 10 },
    },
  };

  // Filter tools based on search term and category
  useEffect(() => {
    let filtered = tools;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (tool) =>
          tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tool.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tool.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter((tool) => tool.category === selectedCategory);
    }

    setFilteredTools(filtered);
  }, [searchTerm, selectedCategory]);

  // Extract unique categories for the filter
  useEffect(() => {
    const uniqueCategories = [
      "All",
      ...new Set(tools.map((tool) => tool.category)),
    ];
    setCategories(uniqueCategories);
  }, []);

  // Handle tool selection
  const handleToolClick = (e, toolIndex, toolLink) => {
    e.preventDefault();
    setLoadingTool(toolIndex);

    // Simulate loading delay before navigation
    setTimeout(() => {
      router.push(toolLink);
    }, 1500);
  };

  // Animation helpers
  const getIconAnimation = (animation) => {
    switch (animation) {
      case "pulse":
        return {
          scale: [1, 1.2, 1],
          transition: { duration: 2, repeat: Infinity },
        };
      case "rotate":
        return {
          rotate: [0, 10, -10, 0],
          transition: { duration: 3, repeat: Infinity },
        };
      case "slide":
        return {
          x: [0, 5, -5, 0],
          transition: { duration: 2, repeat: Infinity },
        };
      case "typewriter":
        return {
          opacity: [1, 0.5, 1],
          transition: { duration: 1.5, repeat: Infinity },
        };
      case "scale":
      default:
        return {
          scale: [1, 1.1, 1],
          transition: { duration: 2, repeat: Infinity },
        };
    }
  };

  // Badge component
  const Badge = ({ text, color }) => {
    if (!text) return null;

    return (
      <motion.span
        className={`${color} text-white text-xs px-2 py-1 rounded-full absolute top-2 right-2`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 20 }}
      >
        {text === "Popular" && <IconStar size={12} className="inline mr-1" />}
        {text === "New" && <IconBolt size={12} className="inline mr-1" />}
        {text === "Trending" && (
          <IconTrendingUp size={12} className="inline mr-1" />
        )}
        {text}
      </motion.span>
    );
  };

  return (
    <div className="w-full">
      {/* Category Filter */}
      <motion.div
        className="mb-6 flex flex-wrap gap-2"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        {categories.map((category) => (
          <motion.button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className="px-4 py-2 rounded-full border text-sm font-medium focus:outline-none"
            variants={categoryButtonVariants}
            animate={selectedCategory === category ? "active" : "inactive"}
            whileHover="hover"
            whileTap={{ scale: 0.95 }}
          >
            <span
              className={
                selectedCategory === category
                  ? "text-cyan-400"
                  : "text-gray-300"
              }
            >
              {category}
            </span>
          </motion.button>
        ))}
      </motion.div>

      {/* Empty state */}
      <AnimatePresence>
        {filteredTools.length === 0 && (
          <motion.div
            className="bg-neutral-800/80 border border-neutral-700 rounded-lg p-8 text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="text-5xl mb-4 mx-auto"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              🔍
            </motion.div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No tools found
            </h3>
            <p className="text-gray-400">
              Try adjusting your search or filter to find what you're looking
              for.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tools grid/list view */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          ref={toolsContainerRef}
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              : "flex flex-col gap-4"
          }
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          <AnimatePresence>
            {filteredTools.map((tool, index) => (
              <motion.div
                key={tool.name}
                variants={
                  viewMode === "grid" ? gridCardVariants : listCardVariants
                }
                whileHover={{
                  scale: loadingTool === index ? 1 : 1.03,
                  transition: { type: "spring", stiffness: 400, damping: 10 },
                }}
                className="cursor-pointer"
                onHoverStart={() => setHoveredCard(index)}
                onHoverEnd={() => setHoveredCard(null)}
                onClick={(e) => handleToolClick(e, index, tool.link)}
                layout
              >
                <div
                  className={
                    viewMode === "grid"
                      ? "bg-gradient-to-br from-neutral-900 to-neutral-950 p-5 rounded-xl shadow-lg border border-neutral-800 h-full relative overflow-hidden group"
                      : "bg-gradient-to-r from-neutral-900 to-neutral-950 p-5 rounded-xl shadow-lg border border-neutral-800 relative overflow-hidden group flex"
                  }
                >
                  {/* Shimmer effect on hover */}
                  {hoveredCard === index && loadingTool !== index && (
                    <motion.div
                      className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent"
                      variants={shimmerEffect}
                      initial="hidden"
                      animate="visible"
                    />
                  )}

                  {/* Loading overlay */}
                  {loadingTool === index && (
                    <motion.div
                      className="absolute inset-0 bg-black bg-opacity-80 flex items-center justify-center z-10 backdrop-blur-sm"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="flex flex-col items-center">
                        <div className="relative">
                          <div className="w-12 h-12 border-4 border-gray-800 rounded-full"></div>
                          <motion.div
                            className="w-12 h-12 border-t-4 border-cyan-500 rounded-full absolute top-0 left-0"
                            animate={{ rotate: 360 }}
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                          ></motion.div>
                          <SiRoboflow className="text-2xl text-cyan-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                        </div>
                        <p className="text-cyan-400 mt-3 text-sm font-medium">
                          Loading {tool.name}...
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Badge */}
                  <Badge text={tool.badge} color={tool.badgeColor} />

                  {viewMode === "grid" ? (
                    // Grid view content
                    <>
                      <div className="flex items-center mb-3">
                        <motion.span
                          className="text-cyan-400 mr-2"
                          animate={getIconAnimation(tool.animation)}
                        >
                          {tool.icon}
                        </motion.span>
                        <h3 className="text-xl font-semibold text-white group-hover:text-cyan-400 transition-colors">
                          {tool.name}
                        </h3>
                      </div>

                      <p className="text-gray-400 mt-2 text-sm">
                        {tool.description}
                      </p>

                      <div className="mt-3 text-xs font-medium text-cyan-500/70 uppercase tracking-wider">
                        {tool.category}
                      </div>

                      <motion.div
                        className="mt-4 text-cyan-400 text-sm flex items-center font-medium"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{
                          opacity:
                            hoveredCard === index && loadingTool !== index
                              ? 1
                              : 0,
                          y:
                            hoveredCard === index && loadingTool !== index
                              ? 0
                              : 10,
                        }}
                        transition={{ duration: 0.3 }}
                      >
                        Try now
                        <IconArrowRight className="h-4 w-4 ml-1" />
                      </motion.div>
                    </>
                  ) : (
                    // List view content
                    <>
                      <div className="flex-shrink-0 mr-5">
                        <motion.div
                          className="w-12 h-12 bg-neutral-800 rounded-lg flex items-center justify-center text-cyan-400"
                          animate={getIconAnimation(tool.animation)}
                        >
                          {tool.icon}
                        </motion.div>
                      </div>

                      <div className="flex-grow">
                        <div className="flex items-center flex-wrap gap-x-2">
                          <h3 className="text-lg font-semibold text-white group-hover:text-cyan-400 transition-colors">
                            {tool.name}
                          </h3>
                          <div className="text-xs font-medium text-cyan-500/70 uppercase tracking-wider mt-0.5">
                            {tool.category}
                          </div>
                        </div>

                        <p className="text-gray-400 mt-1 text-sm">
                          {tool.description}
                        </p>
                      </div>

                      <motion.div
                        className="flex-shrink-0 ml-4 self-center text-cyan-400"
                        initial={{ opacity: 0.5 }}
                        animate={{
                          opacity: hoveredCard === index ? 1 : 0.5,
                          x: hoveredCard === index ? 0 : -5,
                        }}
                        transition={{ duration: 0.2 }}
                      >
                        <IconArrowRight size={20} />
                      </motion.div>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Tools;

