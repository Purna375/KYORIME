"use client";

import React, { useState, useEffect, use } from "react";
import {
  IconArrowLeft,
  IconBook2,
  IconClock,
  IconVideo,
  IconEdit,
  IconTrash,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconFileText,
  IconUsers,
  IconTrophy,
  IconCalendar,
  IconSchool,
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function CourseDetailPage({ params }) {
  const { id } = use(params);
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedChapter, setExpandedChapter] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      fetchCourse();
    }
  }, [loading, id]);

  const fetchCourse = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/courses/${id}`);
      const data = await response.json();

      if (data.success) {
        setCourse(data.data);
      } else {
        console.error("Failed to fetch course:", data.error);
      }
    } catch (error) {
      console.error("Error fetching course:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`${API_URL}/courses/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        alert("Course deleted successfully");
        router.push("/dashboard/learning");
      } else {
        alert("Failed to delete course");
      }
    } catch (error) {
      console.error("Error deleting course:", error);
      alert("Failed to delete course. Please try again.");
    }
  };

  const handlePublish = async () => {
    try {
      const response = await fetch(`${API_URL}/courses/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: course.status === "published" ? "draft" : "published",
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCourse({ ...course, status: data.data.status });
        alert(`Course ${data.data.status === "published" ? "published" : "unpublished"} successfully`);
      }
    } catch (error) {
      console.error("Error updating course:", error);
    }
  };

  if (loading || isLoading) {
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

  if (!course) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <div className="text-center">
          <IconSchool className="w-20 h-20 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Course Not Found</h2>
          <p className="text-gray-400 mb-6">The course you're looking for doesn't exist.</p>
          <Link
            href="/dashboard/learning"
            className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 rounded-xl text-white font-medium transition-colors"
          >
            <IconArrowLeft className="w-5 h-5" />
            Back to Courses
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === course.user_id;
  const totalDuration = course.chapters?.reduce((acc, chapter) => {
    const duration = chapter.duration || "";
    const match = duration.match(/(\d+)/);
    return acc + (match ? parseInt(match[1]) : 0);
  }, 0) || 0;

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <Link
          href="/dashboard/learning"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-cyan-500 mb-6 transition-colors group"
        >
          <IconArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Back to Courses
        </Link>

        {/* Course Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-neutral-900 via-neutral-900 to-cyan-900/20 border border-neutral-800 rounded-2xl p-8 mb-6"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    course.status === "published"
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                  }`}
                >
                  {course.status === "published" ? "Published" : "Draft"}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 capitalize">
                  {course.difficulty_level}
                </span>
                {course.category && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    {course.category}
                  </span>
                )}
              </div>
              
              <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-white to-cyan-400 bg-clip-text text-transparent">
                {course.name}
              </h1>
              
              {course.description && (
                <p className="text-gray-400 text-lg mb-4">{course.description}</p>
              )}

              <div className="flex items-center gap-6 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <IconBook2 className="w-5 h-5 text-cyan-500" />
                  <span>{course.chapters?.length || 0} Chapters</span>
                </div>
                <div className="flex items-center gap-2">
                  <IconClock className="w-5 h-5 text-cyan-500" />
                  <span>{totalDuration > 0 ? `~${totalDuration} hours` : "Duration varies"}</span>
                </div>
                {course.include_video && (
                  <div className="flex items-center gap-2">
                    <IconVideo className="w-5 h-5 text-cyan-500" />
                    <span>Video Resources</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <IconCalendar className="w-5 h-5 text-cyan-500" />
                  <span>Created {new Date(course.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {isOwner && (
              <div className="flex gap-3">
                <button
                  onClick={handlePublish}
                  className="p-3 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-xl transition-all"
                  title={course.status === "published" ? "Unpublish" : "Publish"}
                >
                  <IconCheck className="w-5 h-5 text-green-400" />
                </button>
                <button
                  onClick={() => setDeleteConfirm(true)}
                  className="p-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-xl transition-all"
                  title="Delete Course"
                >
                  <IconTrash className="w-5 h-5 text-red-400" />
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Chapters List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-3">
            <IconBook2 className="w-8 h-8 text-cyan-500" />
            Course Content
          </h2>

          {course.chapters && course.chapters.length > 0 ? (
            course.chapters.map((chapter, index) => (
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden hover:border-cyan-500/30 transition-all"
              >
                <button
                  onClick={() =>
                    setExpandedChapter(expandedChapter === chapter.id ? null : chapter.id)
                  }
                  className="w-full p-6 flex items-center justify-between hover:bg-neutral-800/50 transition-colors"
                >
                  <div className="flex items-center gap-4 text-left flex-1">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white">
                      {chapter.chapter_number}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1">{chapter.chapter_name}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        {chapter.duration && (
                          <span className="flex items-center gap-1">
                            <IconClock className="w-4 h-4" />
                            {chapter.duration}
                          </span>
                        )}
                        {chapter.topics && (
                          <span className="flex items-center gap-1">
                            <IconFileText className="w-4 h-4" />
                            {chapter.topics.length} topics
                          </span>
                        )}
                        {chapter.video_url && (
                          <span className="flex items-center gap-1 text-cyan-400">
                            <IconVideo className="w-4 h-4" />
                            Video available
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {expandedChapter === chapter.id ? (
                    <IconChevronUp className="w-6 h-6 text-cyan-500" />
                  ) : (
                    <IconChevronDown className="w-6 h-6 text-gray-400" />
                  )}
                </button>

                <AnimatePresence>
                  {expandedChapter === chapter.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="border-t border-neutral-800"
                    >
                      <div className="p-6 bg-neutral-900/50">
                        {/* Topics */}
                        {chapter.topics && chapter.topics.length > 0 && (
                          <div className="mb-6">
                            <h4 className="font-semibold text-cyan-400 mb-3 flex items-center gap-2">
                              <IconFileText className="w-5 h-5" />
                              Topics Covered
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {chapter.topics.map((topic, i) => (
                                <span
                                  key={i}
                                  className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-lg text-sm text-cyan-400"
                                >
                                  {topic}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Content */}
                        {chapter.content && (
                          <div className="mb-6">
                            <h4 className="font-semibold text-cyan-400 mb-3">Chapter Overview</h4>
                            <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                              {chapter.content}
                            </p>
                          </div>
                        )}

                        {/* Video Search Query */}
                        {chapter.video_url && (
                          <div className="bg-neutral-800 border border-cyan-500/30 rounded-xl p-4">
                            <h4 className="font-semibold text-cyan-400 mb-2 flex items-center gap-2">
                              <IconVideo className="w-5 h-5" />
                              Recommended Video
                            </h4>
                            <p className="text-gray-400 text-sm mb-3">
                              Search YouTube for: <span className="text-cyan-400 font-medium">{chapter.video_url}</span>
                            </p>
                            <a
                              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(chapter.video_url)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 rounded-lg text-white text-sm font-medium transition-all"
                            >
                              <IconVideo className="w-4 h-4" />
                              Search on YouTube
                            </a>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          ) : (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-12 text-center">
              <IconBook2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No chapters available yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6"
            onClick={() => setDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-neutral-900 border border-red-500/30 rounded-2xl p-8 max-w-md w-full"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <IconTrash className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Delete Course?</h3>
                <p className="text-gray-400 mb-6">
                  This will permanently delete "{course.name}" and all its chapters. This action cannot be undone.
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={() => setDeleteConfirm(false)}
                    className="flex-1 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-600 rounded-xl font-medium transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
