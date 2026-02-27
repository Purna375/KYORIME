"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import aiLearningAPI from "@/lib/aiLearningAPI";
import LearningInterface from "@/components/Learning/LearningInterface";
import { IconLoader2 } from "@tabler/icons-react";
import AlertDialog from "@/components/ui/AlertDialog";

export default function StudyPage() {
    const params = useParams();
    const router = useRouter();
    const courseId = params.courseId;

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isGeneratingContent, setIsGeneratingContent] = useState(false);
    const [alertConfig, setAlertConfig] = useState({ isOpen: false });

    useEffect(() => {
        if (courseId) {
            loadCourseData();
        }
    }, [courseId]);

    const loadCourseData = async () => {
        setLoading(true);
        try {
            console.log('🔄 Fetching course data for ID:', courseId);
            const response = await aiLearningAPI.getCourse(courseId);
            console.log('📦 Full API Response:', response);
            console.log('📦 response.data:', response.data);

            // Backend returns { success: true, data: { ...course with chapters } }
            let courseData = null;

            if (response?.data?.success && response?.data?.data) {
                // Structure: { data: { success: true, data: {...} } }
                courseData = response.data.data;
                console.log('✅ Extracted from response.data.data');
            } else if (response?.success && response?.data) {
                // Structure: { success: true, data: {...} }
                courseData = response.data;
                console.log('✅ Extracted from response.data');
            } else if (response?.data) {
                // Direct data
                courseData = response.data;
                console.log('✅ Using response.data directly');
            } else if (response?.id) {
                // Direct course object
                courseData = response;
                console.log('✅ Using response directly');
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

                console.log('📚 Mapped course:', mappedCourse);
                console.log('📚 Chapter count:', mappedCourse.chapters.length);
                console.log('📚 First chapter:', mappedCourse.chapters[0]);
                setCourse(mappedCourse);
            } else {
                console.error('❌ Could not extract course data from response');
            }
        } catch (error) {
            console.error("Failed to load course:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProgress = async (progress, completedIds) => {
        if (!course) return;
        try {
            await aiLearningAPI.updateProgress(course.id, progress);
        } catch (err) {
            console.error("Progress update failed:", err);
        }
    };

    const handleGenerateContent = async (id) => {
        if (!course) return;
        setIsGeneratingContent(true);
        try {
            const response = await aiLearningAPI.generateCourseContent(course.id);
            if (response.data?.success) {
                await loadCourseData();
                setAlertConfig({
                    isOpen: true,
                    title: "Success",
                    message: "Course content generated successfully!",
                    type: "success"
                });
            }
        } catch (error) {
            console.error('Generation failed:', error);
            setAlertConfig({
                isOpen: true,
                title: "Error",
                message: "Failed to generate content. Please try again.",
                type: "error"
            });
        } finally {
            setIsGeneratingContent(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-gray-400 bg-neutral-950">
                <IconLoader2 size={48} className="animate-spin mb-4 text-cyan-500" />
                <p>Loading learning experience...</p>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-gray-400 bg-neutral-950">
                <p>Course not found.</p>
                <button
                    onClick={() => router.push('/dashboard/learning')}
                    className="mt-4 text-cyan-400 hover:underline"
                >
                    Return to Learning Center
                </button>
            </div>
        );
    }

    return (
        <>
            <LearningInterface
                course={course}
                initialProgress={course.progress || 0} // Using actual progress from enrollment data
                onUpdateProgress={handleUpdateProgress}
                onExit={() => router.push(`/dashboard/learning/${courseId}`)}
                onGenerateContent={() => handleGenerateContent(course.id)}
                isGenerating={isGeneratingContent}
            />
            <AlertDialog
                {...alertConfig}
                onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))}
            />
        </>
    );
}
