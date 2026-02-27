"use client";

import React, { useState, useEffect } from "react";
import {
    IconArrowLeft,
    IconLoader2,
    IconTrophy,
    IconClock,
    IconList,
    IconVideo,
    IconEdit,
    IconCheck,
    IconWand
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import aiLearningAPI from "@/lib/aiLearningAPI";
import Link from "next/link";
import AlertDialog from "@/components/ui/AlertDialog";

export default function CourseDetailPage() {
    const router = useRouter();
    const params = useParams();
    const courseId = params.courseId;

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isGeneratingContent, setIsGeneratingContent] = useState(false);
    const [isReadOnly, setIsReadOnly] = useState(false); // Can interpret this from search params if needed

    // Chapter Edit State
    const [editingChapter, setEditingChapter] = useState(null);
    const [editData, setEditData] = useState({});

    // Alert State
    const [alertConfig, setAlertConfig] = useState({ isOpen: false });
    const [isStartingLearning, setIsStartingLearning] = useState(false);

    useEffect(() => {
        if (courseId) {
            loadCourseData();
        }
    }, [courseId]);

    const loadCourseData = async () => {
        setLoading(true);
        try {
            const response = await aiLearningAPI.getCourse(courseId);

            // Backend returns { success: true, data: { ...course with chapters } }
            let courseData = null;

            if (response?.data?.success && response?.data?.data) {
                courseData = response.data.data;
            } else if (response?.success && response?.data) {
                courseData = response.data;
            } else if (response?.data) {
                courseData = response.data;
            } else if (response?.id) {
                courseData = response;
            }

            if (courseData) {
                // Normalize chapters and map fields
                const mappedCourse = {
                    ...courseData,
                    id: courseData.id,
                    title: courseData.name || courseData.title,
                    name: courseData.name || courseData.title,
                    problem_id: courseData.id,
                    difficulty: courseData.difficulty_level || courseData.difficulty,
                    isContentGenerated: courseData.is_content_generated,
                    chapters: (courseData.chapters || []).map(ch => ({
                        ...ch,
                        title: ch.chapter_name || ch.title,
                        chapter_name: ch.chapter_name || ch.title
                    })).sort((a, b) => a.chapter_number - b.chapter_number)
                };

                setCourse(mappedCourse);
            }
        } catch (error) {
            console.error("Failed to load course:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateContent = async () => {
        if (!course) return;
        setIsGeneratingContent(true);
        try {
            const response = await aiLearningAPI.generateCourseContent(course.id);
            if (response.data?.success) {
                setAlertConfig({
                    isOpen: true,
                    title: "Success!",
                    message: "Course content has been generated successfully. You can now start learning.",
                    type: "success",
                    onAction: () => router.push('/dashboard/learning')
                });
            }
        } catch (error) {
            console.error('Generation failed:', error);
            setAlertConfig({
                isOpen: true,
                title: "Generation Failed",
                message: `Failed to generate course content: ${error.message || 'Unknown error'}. Please try again.`,
                type: "error"
            });
        } finally {
            setIsGeneratingContent(false);
        }
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty?.toLowerCase()) {
            case "easy": return "text-green-400 bg-green-500/10 border-green-500/20";
            case "medium": return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
            case "hard": return "text-red-400 bg-red-500/10 border-red-500/20";
            default: return "text-gray-400 bg-gray-500/10 border-gray-500/20";
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-gray-400">
                <IconLoader2 size={48} className="animate-spin mb-4 text-cyan-500" />
                <p>Loading course details...</p>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-gray-400">
                <p>Course not found.</p>
                <Link href="/dashboard/learning" className="mt-4 text-cyan-400 hover:underline">Return to Learning Center</Link>
            </div>
        );
    }

    const startLearningConfig = {
        pathname: `/dashboard/learning/${courseId}/study`,
    };

    return (
        <div className="fixed inset-0 z-[100] bg-neutral-950 flex flex-col overflow-y-auto custom-scrollbar">
            {/* Header Action */}
            <div className="p-6">
                <Link
                    href="/dashboard/learning"
                    className="inline-flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
                >
                    <IconArrowLeft size={20} />
                    Back to Learning Center
                </Link>

                {/* Course Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-neutral-800 pb-8">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                            <h1 className="text-4xl font-bold text-white bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                                {course.name || course.title}
                            </h1>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${getDifficultyColor(course.difficulty_level || course.difficulty)}`}>
                                {course.difficulty_level || course.difficulty}
                            </span>
                        </div>
                        <p className="text-lg text-gray-400 max-w-3xl leading-relaxed">
                            {course.description}
                        </p>
                    </div>

                    <div className="flex gap-3">
                        {/* Start Learning Button - Only if generated */}
                        {course.isContentGenerated && (course.is_content_generated || course.chapters?.every(c => c.is_generated)) && (
                            <button
                                onClick={() => {
                                    setIsStartingLearning(true);
                                    router.push(`/dashboard/learning/${courseId}/study`);
                                }}
                                disabled={isStartingLearning}
                                className="flex items-center gap-2 bg-white text-black hover:bg-cyan-50 px-6 py-3 rounded-xl font-bold shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isStartingLearning ? <IconLoader2 size={20} className="animate-spin" /> : null}
                                Start Learning
                            </button>
                        )}

                        {/* Generate Button - Only if NOT generated */}
                        {!isReadOnly && !course.isContentGenerated && (!course.is_content_generated || course.chapters?.some(c => !c.is_generated)) && (
                            <motion.button
                                onClick={handleGenerateContent}
                                disabled={isGeneratingContent}
                                className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-cyan-500/25 transition-all text-sm uppercase tracking-wide whitespace-nowrap"
                                whileHover={{ scale: isGeneratingContent ? 1 : 1.05 }}
                                whileTap={{ scale: isGeneratingContent ? 1 : 0.95 }}
                            >
                                {isGeneratingContent ? (
                                    <>
                                        <IconLoader2 size={20} className="animate-spin" />
                                        Generating Content...
                                    </>
                                ) : (
                                    <>
                                        <IconWand size={20} />
                                        Generate Course Content
                                    </>
                                )}
                            </motion.button>
                        )}
                    </div>
                </div>

                {/* Info Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                    <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                            <IconTrophy size={28} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Skill Level</p>
                            <p className="text-white font-bold text-lg">{course.difficulty_level || course.difficulty}</p>
                        </div>
                    </div>
                    <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4">
                        <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                            <IconClock size={28} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Duration</p>
                            <p className="text-white font-bold text-lg">{course.duration}</p>
                        </div>
                    </div>
                    <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4">
                        <div className="p-3 bg-orange-500/10 rounded-xl text-orange-400">
                            <IconList size={28} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Chapters</p>
                            <p className="text-white font-bold text-lg">{course.chapters?.length || course.number_of_chapters} Chapters</p>
                        </div>
                    </div>
                    <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4">
                        <div className="p-3 bg-green-500/10 rounded-xl text-green-400">
                            <IconVideo size={28} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Video Content</p>
                            <p className="text-white font-bold text-lg">{course.video_included ? 'Included' : 'Not Included'}</p>
                        </div>
                    </div>
                </div>

                {/* Chapters List */}
                <div className="max-w-5xl">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <span className="w-2 h-8 bg-cyan-500 rounded-full"></span>
                        Course Layout
                    </h2>

                    <div className="space-y-4">
                        {course.chapters?.map((chapter, index) => (
                            <motion.div
                                key={chapter.id || index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                onClick={() => {
                                    if (course.isContentGenerated) {
                                        setIsStartingLearning(true);
                                        router.push(`/dashboard/learning/${courseId}/study?chapterId=${chapter.id}`); // Optional: support deep link if implemented
                                    }
                                }}
                                className={`bg-neutral-900/50 border border-neutral-800 rounded-xl p-5 hover:border-neutral-700 transition-colors group flex items-start gap-5 ${course.isContentGenerated ? 'cursor-pointer hover:bg-neutral-800/50' : ''}`}
                            >
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-neutral-800 text-gray-400 font-bold flex items-center justify-center border border-neutral-700 group-hover:border-cyan-500/50 group-hover:text-cyan-400 transition-all">
                                    {index + 1}
                                </div>

                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-bold text-gray-200 group-hover:text-cyan-50 transition-colors">
                                            {chapter.chapter_name || chapter.title}
                                        </h3>
                                    </div>
                                    <p className="text-gray-400 text-sm mb-3">
                                        {chapter.about}
                                    </p>

                                    <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
                                        <span className="flex items-center gap-1.5 bg-neutral-800 px-2 py-1 rounded text-gray-400">
                                            <IconClock size={14} /> {chapter.duration}
                                        </span>
                                        {chapter.is_generated && (
                                            <span className="flex items-center gap-1.5 text-green-500/50">
                                                <IconCheck size={14} /> Ready to learn
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            <AlertDialog
                {...alertConfig}
                onClose={() => {
                    if (alertConfig.onAction) alertConfig.onAction();
                    setAlertConfig(prev => ({ ...prev, isOpen: false }));
                }}
            />
        </div>
    );
}
