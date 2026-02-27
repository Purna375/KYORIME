"use client";

import React, { useState, useEffect } from "react";

import { motion, useMotionValue } from "framer-motion";
import {
  IconSearch,
  IconLayoutGrid,
  IconLayoutList,
  IconPlus,
  IconSchool,
  IconBrain,
  IconRocket,
  IconChartBar,
  IconBook,
  IconBook2,
  IconLoader2
} from "@tabler/icons-react";
import CourseGeneratorModal from "@/components/Learning/CourseGeneratorModal";
import aiLearningAPI from "@/lib/aiLearningAPI";
import ExploreCourseCard from "@/components/Learning/ExploreCourseCard";
import LibraryCourseCard from "@/components/Learning/LibraryCourseCard";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AlertDialog from "@/components/ui/AlertDialog";

export default function LearningCenterPage() {
  const router = useRouter();

  // UI State
  const [viewMode, setViewMode] = useState("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("explore"); // explore, your-courses, library
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Data State
  const [exploreCourses, setExploreCourses] = useState([]);
  const [yourCourses, setYourCourses] = useState([]);
  const [libraryCourses, setLibraryCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Generator Modal State
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false });

  useEffect(() => {
    setMounted(true);
    loadData();
  }, []);

  // Load courses from API
  const loadData = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      const [explore, yourOwn, enrolled] = await Promise.all([
        aiLearningAPI.getExploreCourses(),
        aiLearningAPI.getUserCourses(),
        aiLearningAPI.getEnrolledCourses()
      ]);

      setExploreCourses(explore.data || []);
      setYourCourses(yourOwn.data || []);
      setLibraryCourses(enrolled.data || []);
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  // Handle problem generation call back
  const handleProblemGenerated = (problem) => {
    loadData();
    setIsGeneratorOpen(false);
    const newCourseId = problem.id || problem.problem_id;
    if (newCourseId) {
      router.push(`/dashboard/learning/${newCourseId}`);
    }
  };

  // Handle Enrollment
  const handleEnroll = async (course) => {
    const courseId = course.problem_id || course.id;

    // Optimistic Update
    setExploreCourses(prev => prev.map(c =>
      ((c.problem_id || c.id) === courseId) ? { ...c, isEnrolled: true } : c
    ));
    setLibraryCourses(prev => {
      // Avoid duplicates if user clicks twice fast
      if (prev.some(c => (c.problem_id || c.id) === courseId)) return prev;
      return [{ ...course, isEnrolled: true, problem_id: courseId }, ...prev];
    });

    try {
      const response = await aiLearningAPI.enrollCourse(courseId);
      if (response.data?.success) {
        // Silent refresh to ensure consistent data
        await loadData(false);
        setActiveTab('library');
      }
    } catch (error) {
      console.error('Enrollment error:', error);
      setAlertConfig({
        isOpen: true,
        title: "Enrollment Failed",
        message: "Failed to enroll in the course. Please try again later.",
        type: "error"
      });
      // Revert if failed
      loadData(false);
    }
  };

  const handleExploreCardClick = (courseId) => {
    router.push(`/dashboard/learning/${courseId}`);
  };

  const handleLibraryCardClick = (course) => {
    router.push(`/dashboard/learning/${course.problem_id}/study`);
  };

  const handleYourCourseClick = (courseId) => {
    router.push(`/dashboard/learning/${courseId}`);
  };

  const handleDeleteCourse = (course) => {
    setAlertConfig({
      isOpen: true,
      title: "Delete Course",
      message: `Are you sure you want to delete "${course.title}"?`,
      type: "warning",
      confirmText: "Delete",
      onConfirm: async () => {
        const courseId = course.problem_id || course.id;

        // Optimistic Delete
        setYourCourses(prev => prev.filter(c => (c.problem_id || c.id) !== courseId));
        setExploreCourses(prev => prev.filter(c => (c.problem_id || c.id) !== courseId));
        setLibraryCourses(prev => prev.filter(c => (c.problem_id || c.id) !== courseId));

        try {
          const response = await aiLearningAPI.deleteCourse(courseId);
          if (!response.data?.success) {
            throw new Error('Delete failed');
          }
        } catch (error) {
          console.error('Failed to delete course:', error);
          setAlertConfig({
            isOpen: true,
            title: "Delete Failed",
            message: "Failed to delete the course. Please try again.",
            type: "error"
          });
          loadData(false); // Revert
        }
      }
    });
  };

  // Helper to filter courses
  const getFilteredCourses = (courses) => {
    if (!searchTerm) return courses;
    return courses.filter(c =>
      c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  // Animation Variants (Copied from CodingPractice)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.3 },
    },
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -50 },
    visible: {
      opacity: 1, y: 0,
      transition: { type: "spring", stiffness: 100, damping: 15 },
    },
  };

  const letterAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1, y: 0,
      transition: { delay: i * 0.08, type: "spring", stiffness: 100, damping: 15 },
    }),
  };

  const buttonVariants = {
    rest: { scale: 1 },
    hover: { scale: 1.05 },
    tap: { scale: 0.95 },
  };

  const text = "AI Learning Center";

  if (!mounted) return null;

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
                <IconBook2 size={48} className="text-white" />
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
                    AI-Powered
                  </motion.span>
                </motion.div>
                <p className="text-gray-300 mt-2 text-lg">
                  Master any skill with our personalized curriculum engine.
                  Learn, practice, and track your progress in real-time.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search courses..."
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
                <IconBrain className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">AI Curriculum</h3>
              <p className="text-gray-400 text-sm mt-1">
                Custom tailored paths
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
                <IconRocket className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Adaptive Learning</h3>
              <p className="text-gray-400 text-sm mt-1">
                Personalized paths based on your progress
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
                <IconBook className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Rich Content</h3>
              <p className="text-gray-400 text-sm mt-1">
                Engaging and interactive learning experience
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
                <IconChartBar className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Progress Tracking</h3>
              <p className="text-gray-400 text-sm mt-1">
                Delight insights into your progress
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Actions & Tabs */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          {/* Tabs */}
          <div className="flex bg-neutral-900 p-1 rounded-xl border border-neutral-800">
            {[
              { id: 'explore', label: 'Explore Courses', count: exploreCourses.length },
              { id: 'your-courses', label: 'Your Courses', count: yourCourses.length },
              { id: 'library', label: 'Library', count: libraryCourses.length }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 sm:px-6 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === tab.id
                  ? 'bg-neutral-800 text-cyan-400 shadow-sm'
                  : 'text-gray-400 hover:text-white'
                  }`}
              >
                {tab.label}
                <span className="px-1.5 py-0.5 bg-neutral-700 rounded text-xs text-gray-300">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <motion.button
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg hover:shadow-cyan-500/20"
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            onClick={() => setIsGeneratorOpen(true)}
          >
            <IconPlus size={18} />
            <span>Create New Course</span>
          </motion.button>
        </div>

        {/* Content Flow */}
        {isLoading ? (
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
          <motion.div
            className={`flex flex-wrap gap-6 justify-center lg:justify-start`}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Explore Tab */}
            {activeTab === 'explore' && getFilteredCourses(exploreCourses).map((course, index) => (
              <Link
                key={course.problem_id || course.id || index}
                href={`/dashboard/learning/${course.problem_id || course.id}`}
                className="contents"
              >
                <ExploreCourseCard
                  course={course}
                  onEnroll={() => handleEnroll(course)}
                />
              </Link>
            ))}

            {/* Your Courses Tab */}
            {activeTab === 'your-courses' && getFilteredCourses(yourCourses).map((course, index) => (
              <Link
                key={course.problem_id || course.id || index}
                href={`/dashboard/learning/${course.problem_id || course.id}`}
                className="contents"
              >
                <ExploreCourseCard
                  course={course}
                  onDelete={handleDeleteCourse}
                  isEditable={true}
                />
              </Link>
            ))}

            {/* Library Tab */}
            {activeTab === 'library' && getFilteredCourses(libraryCourses).map((course, index) => (
              <LibraryCourseCard
                key={course.problem_id || course.id || index}
                course={course}
                onClick={() => handleLibraryCardClick(course)}
              />
            ))}

            {/* Empty States */}
            {!isLoading && (
              (activeTab === 'explore' && exploreCourses.length === 0) ||
              (activeTab === 'your-courses' && yourCourses.length === 0) ||
              (activeTab === 'library' && libraryCourses.length === 0)
            ) && (
                <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mb-4 text-gray-600">
                    <IconSearch size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">No Courses Found</h3>
                  <p className="text-gray-400 max-w-md">
                    {activeTab === 'library' ? "Enroll in courses to see them here." : "Try adjusting your search or create a new course."}
                  </p>
                </div>
              )}
          </motion.div>
        )}
      </div>

      <CourseGeneratorModal
        isOpen={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        onGenerate={handleProblemGenerated}
      />

      <AlertDialog
        {...alertConfig}
        onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
