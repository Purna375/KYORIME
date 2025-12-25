"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  IconBook2,
  IconPlus,
  IconTrash,
  IconArrowRight,
  IconPencil,
  IconClock,
  IconLayoutGrid,
  IconLayoutList,
  IconUsers,
  IconTrophy,
  IconVideo,
  IconX,
  IconSearch,
  IconFilter,
  IconStar,
  IconBookmark,
  IconSchool,
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function LearningPage() {
  const [activeTab, setActiveTab] = useState("my-learning"); // my-learning, my-courses, explore
  const [courses, setCourses] = useState([]);
  const [publicCourses, setPublicCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const { user, loading } = useAuth();
  const router = useRouter();
  const modalRef = useRef(null);

  // Create course form state
  const [courseForm, setCourseForm] = useState({
    name: "",
    description: "",
    numberOfChapters: 5,
    includeVideo: true,
    difficultyLevel: "beginner",
    category: "",
  });

  const difficultyOptions = ["beginner", "intermediate", "advanced", "expert"];
  const categoryOptions = [
    "Programming",
    "Web Development",
    "Data Science",
    "Machine Learning",
    "DevOps",
    "Mobile Development",
    "Design",
    "Business",
    "Other",
  ];

  useEffect(() => {
    if (!loading && user) {
      fetchCourses();
      fetchEnrolledCourses();
      fetchPublicCourses();
    } else if (!loading && !user) {
      setIsLoading(false);
      fetchPublicCourses();
    }
  }, [loading, user]);

  // Normalize backend course object (snake_case) to frontend-friendly camelCase
  const mapCourse = (c) => {
    if (!c) return c;
    const mapped = {
      id: c.id,
      userId: c.user_id || c.userId,
      name: c.name,
      description: c.description || c.course_description,
      numberOfChapters: c.number_of_chapters || c.numberOfChapters || c.numberOfChapters === 0 ? c.number_of_chapters || c.numberOfChapters : undefined,
      includeVideo: c.include_video !== undefined ? c.include_video : c.includeVideo,
      difficultyLevel: c.difficulty_level || c.difficultyLevel,
      category: c.category,
      status: c.status,
      thumbnailUrl: c.thumbnail_url || c.thumbnailUrl,
      createdAt: c.created_at || c.createdAt,
      updatedAt: c.updated_at || c.updatedAt,
      chapters: (c.chapters || []).map((ch) => ({
        id: ch.id,
        courseId: ch.course_id || ch.courseId,
        chapterNumber: ch.chapter_number || ch.chapterNumber,
        chapter_name: ch.chapter_name || ch.chapterName || ch.chapter_name,
        chapterName: ch.chapter_name || ch.chapterName,
        duration: ch.duration,
        topics: ch.topics || ch.topics,
        video_url: ch.video_url || ch.videoUrl || ch.video_search_query,
        videoUrl: ch.video_url || ch.videoUrl || ch.video_search_query,
        content: ch.content,
      })),
    };
    return mapped;
  };

  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const userId = user?.id || "guest";
      const response = await fetch(`${API_URL}/courses?userId=${userId}`);
      const data = await response.json();

      if (data.success) {
        setCourses((data.data || []).map(mapCourse));
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPublicCourses = async () => {
    try {
      const response = await fetch(`${API_URL}/courses?status=published`);
      const data = await response.json();

      if (data.success) {
        const items = (data.data || []).map(mapCourse);
        if (items.length === 0) {
          // fallback: fetch all courses if none published (dev convenience)
          const resAll = await fetch(`${API_URL}/courses`);
          const allData = await resAll.json();
          if (allData.success) setPublicCourses((allData.data || []).map(mapCourse));
        } else {
          setPublicCourses(items);
        }
      }
    } catch (error) {
      console.error("Error fetching public courses:", error);
    }
  };

  const fetchEnrolledCourses = async () => {
    try {
      const userId = user?.id || "guest";
      const response = await fetch(`${API_URL}/courses/enrolled/user?userId=${userId}`);
      const data = await response.json();

      if (data.success) {
        setEnrolledCourses((data.data || []).map(mapCourse));
      }
    } catch (error) {
      console.error("Error fetching enrolled courses:", error);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    
    setIsLoading(true);
    try {
      const userId = user?.id || "guest";
      const response = await fetch(`${API_URL}/courses/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...courseForm,
          userId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const created = mapCourse(data.data);
        setCourses([created, ...courses]);
        setShowCreateModal(false);
        setCourseForm({
          name: "",
          description: "",
          numberOfChapters: 5,
          includeVideo: true,
          difficultyLevel: "beginner",
          category: "",
        });
        alert("Course created successfully with AI-generated content!");
      } else {
        alert("Failed to create course: " + (data.error || "Unknown error"));
      }
    } catch (error) {
      console.error("Error creating course:", error);
      alert("Failed to create course. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/courses/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        setCourses(courses.filter((c) => c.id !== id));
        setDeleteConfirm(null);
        alert("Course deleted successfully");
      } else {
        alert("Failed to delete course");
      }
    } catch (error) {
      console.error("Error deleting course:", error);
      alert("Failed to delete course. Please try again.");
    }
  };

  const filteredCourses = courses.filter((course) =>
    course.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEnrolledCourses = enrolledCourses.filter((course) =>
    course.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPublicCourses = publicCourses.filter((course) =>
    course.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Close modal on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        setShowCreateModal(false);
      }
    };

    if (showCreateModal) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showCreateModal]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <IconSchool className="w-20 h-20 text-cyan-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-white mb-4">Welcome to Learning Platform</h2>
          <p className="text-gray-400 mb-8">
            Please sign in to create courses and track your learning journey
          </p>
          <Link
            href="/sign-in"
            className="inline-block px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
          >
            Sign In to Continue
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-2">
              Learning Dashboard
            </h1>
            <p className="text-gray-400 text-lg">
              Create, explore, and master new skills
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
          >
            <IconPlus size={20} />
            Create Course
          </motion.button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-neutral-800">
          {[
            { id: "my-learning", label: "My Learning", icon: IconBook2 },
            { id: "my-courses", label: "My Courses", icon: IconSchool },
            { id: "explore", label: "Explore", icon: IconUsers },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 font-medium transition-all relative ${
                activeTab === tab.id
                  ? "text-cyan-400"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <tab.icon size={20} />
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 to-blue-600"
                />
              )}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Search and View Controls */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 relative">
          <IconSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-neutral-900 border border-neutral-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 bg-neutral-900 rounded-xl p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === "grid"
                ? "bg-cyan-500 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <IconLayoutGrid size={20} />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === "list"
                ? "bg-cyan-500 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <IconLayoutList size={20} />
          </button>
        </div>
      </div>

      {/* Course Grid/List */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-neutral-900 rounded-xl p-6 h-64 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {activeTab === "my-learning" && (
              <CourseGrid
                courses={filteredEnrolledCourses}
                viewMode={viewMode}
                emptyMessage="You haven't enrolled in any courses yet"
                emptyAction={() => setActiveTab("explore")}
                emptyActionLabel="Explore Courses"
              />
            )}

            {activeTab === "my-courses" && (
              <CourseGrid
                courses={filteredCourses}
                viewMode={viewMode}
                onDelete={handleDelete}
                emptyMessage="You haven't created any courses yet"
                emptyAction={() => setShowCreateModal(true)}
                emptyActionLabel="Create Your First Course"
              />
            )}

            {activeTab === "explore" && (
              <CourseGrid
                courses={filteredPublicCourses}
                viewMode={viewMode}
                emptyMessage="No courses available to explore"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Course Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              ref={modalRef}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-neutral-900 rounded-2xl p-8 max-w-2xl w-full border border-neutral-800 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  Create New Course
                </h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 hover:bg-neutral-800 rounded-lg transition-colors"
                >
                  <IconX size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateCourse} className="space-y-6">
                {/* Course Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Course Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={courseForm.name}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, name: e.target.value })
                    }
                    placeholder="e.g., Full Stack Web Development"
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={courseForm.description}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, description: e.target.value })
                    }
                    placeholder="Brief description of what students will learn..."
                    rows={4}
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                  />
                </div>

                {/* Number of Chapters */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Number of Chapters
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={courseForm.numberOfChapters}
                    onChange={(e) =>
                      setCourseForm({
                        ...courseForm,
                        numberOfChapters: parseInt(e.target.value),
                      })
                    }
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                {/* Include Video Toggle */}
                <div className="flex items-center justify-between p-4 bg-neutral-800 rounded-xl">
                  <div className="flex items-center gap-3">
                    <IconVideo size={24} className="text-cyan-400" />
                    <div>
                      <p className="font-medium">Include Video Resources</p>
                      <p className="text-sm text-gray-400">
                        Add related YouTube videos for each chapter
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setCourseForm({
                        ...courseForm,
                        includeVideo: !courseForm.includeVideo,
                      })
                    }
                    className={`relative w-14 h-8 rounded-full transition-colors ${
                      courseForm.includeVideo ? "bg-cyan-500" : "bg-neutral-700"
                    }`}
                  >
                    <motion.div
                      animate={{ x: courseForm.includeVideo ? 24 : 2 }}
                      className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                    />
                  </button>
                </div>

                {/* Difficulty Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Difficulty Level
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {difficultyOptions.map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() =>
                          setCourseForm({ ...courseForm, difficultyLevel: level })
                        }
                        className={`px-4 py-3 rounded-xl font-medium capitalize transition-all ${
                          courseForm.difficultyLevel === level
                            ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30"
                            : "bg-neutral-800 text-gray-400 hover:text-white hover:bg-neutral-700"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Category (Optional)
                  </label>
                  <select
                    value={courseForm.category}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, category: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-colors"
                  >
                    <option value="">Select a category</option>
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Submit Button */}
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
                  >
                    Generate Course
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Course Grid Component
function CourseGrid({
  courses,
  viewMode,
  onDelete,
  emptyMessage,
  emptyAction,
  emptyActionLabel,
}) {
  if (courses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20"
      >
        <IconBook2 className="w-24 h-24 text-gray-700 mb-6" />
        <p className="text-xl text-gray-400 mb-6">{emptyMessage}</p>
        {emptyAction && (
          <button
            onClick={emptyAction}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
          >
            {emptyActionLabel}
          </button>
        )}
      </motion.div>
    );
  }

  if (viewMode === "grid") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course, index) => (
          <CourseCard key={course.id} course={course} index={index} onDelete={onDelete} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {courses.map((course, index) => (
        <CourseListItem key={course.id} course={course} index={index} onDelete={onDelete} />
      ))}
    </div>
  );
}

// Course Card Component
function CourseCard({ course, index, onDelete }) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -8 }}
      className="bg-gradient-to-br from-neutral-900 to-neutral-800 rounded-2xl p-6 border border-neutral-800 hover:border-cyan-500/50 transition-all cursor-pointer group"
      onClick={() => router.push(`/dashboard/learning/${course.id}`)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl">
            <IconBook2 size={24} />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white group-hover:text-cyan-400 transition-colors line-clamp-1">
              {course.name}
            </h3>
            <p className="text-sm text-gray-400 capitalize">{course.difficultyLevel}</p>
          </div>
        </div>
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(course.id);
            }}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
          >
            <IconTrash size={18} className="text-red-400" />
          </button>
        )}
      </div>

      {course.description && (
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {course.description}
        </p>
      )}

      <div className="flex items-center gap-4 text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <IconBook2 size={16} />
          <span>{course.numberOfChapters} chapters</span>
        </div>
        {course.includeVideo && (
          <div className="flex items-center gap-1">
            <IconVideo size={16} />
            <span>Videos</span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-neutral-700 flex items-center justify-between">
        <span className="text-xs text-gray-500">
          {new Date(course.createdAt).toLocaleDateString()}
        </span>
        <IconArrowRight
          size={20}
          className="text-cyan-400 group-hover:translate-x-1 transition-transform"
        />
      </div>
    </motion.div>
  );
}

// Course List Item Component
function CourseListItem({ course, index, onDelete }) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-neutral-900 rounded-xl p-6 border border-neutral-800 hover:border-cyan-500/50 transition-all cursor-pointer group flex items-center gap-6"
      onClick={() => router.push(`/dashboard/learning/${course.id}`)}
    >
      <div className="p-4 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl">
        <IconBook2 size={32} />
      </div>

      <div className="flex-1">
        <h3 className="font-bold text-xl text-white group-hover:text-cyan-400 transition-colors mb-1">
          {course.name}
        </h3>
        {course.description && (
          <p className="text-gray-400 text-sm line-clamp-1">{course.description}</p>
        )}
        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
          <span className="capitalize">{course.difficultyLevel}</span>
          <span>•</span>
          <span>{course.numberOfChapters} chapters</span>
          {course.includeVideo && (
            <>
              <span>•</span>
              <span>Videos included</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(course.id);
            }}
            className="p-3 hover:bg-red-500/20 rounded-lg transition-colors"
          >
            <IconTrash size={20} className="text-red-400" />
          </button>
        )}
        <IconArrowRight
          size={24}
          className="text-cyan-400 group-hover:translate-x-1 transition-transform"
        />
      </div>
    </motion.div>
  );
}

export default LearningPage
