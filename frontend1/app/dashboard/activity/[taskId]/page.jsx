"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    IconArrowLeft,
    IconLoader2,
    IconCode,
    IconBrain,
    IconCheck,
    IconX,
    IconTrophy,
    IconLayoutGrid
} from "@tabler/icons-react";
import dailyTaskAPI from "@/lib/dailyTaskAPI";
import ProblemDisplay from "@/components/CodingPractice/ProblemDisplay";
import CodeEditor from "@/components/CodingPractice/CodeEditor";
import TestResults from "@/components/CodingPractice/TestResults";

export default function ActivityPage() {
    const router = useRouter();
    const params = useParams();
    const taskId = params.id || params.taskId; // Next.js dynamic route param

    const [loading, setLoading] = useState(true);
    const [task, setTask] = useState(null);
    const [content, setContent] = useState(null);
    const [submission, setSubmission] = useState(null);
    const [quizAnswer, setQuizAnswer] = useState(null);
    const [isCompleting, setIsCompleting] = useState(false);
    const [completionSuccess, setCompletionSuccess] = useState(false);

    useEffect(() => {
        if (taskId) loadTask();
    }, [taskId]);

    const loadTask = async () => {
        try {
            const res = await dailyTaskAPI.getTaskById(taskId);
            if (res.success) {
                setTask(res.task);
                setContent(res.content);
            } else {
                console.error("Task load failed:", res.message);
            }
        } catch (e) {
            console.error("Error loading task", e);
        } finally {
            setLoading(false);
        }
    };

    const handleCodingSubmit = async () => {
        if (!submission) return;
        setIsCompleting(true);
        // Calculate abstract score based on test cases passed
        const score = submission.score || (submission.passed_test_cases / submission.total_test_cases) * 100;

        try {
            await dailyTaskAPI.completeTask(taskId, score);
            setCompletionSuccess(true);
            setTimeout(() => router.push('/dashboard'), 2000);
        } catch (e) {
            console.error("Completion failed", e);
        } finally {
            setIsCompleting(false);
        }
    };

    const handleQuizSubmit = async () => {
        if (quizAnswer === null) return;
        setIsCompleting(true);
        // Simple logic: if selected answer matches correct answer (assuming content.correct_option is 0-3 index)
        // If content doesn't have correct_potion, we assume 100 for now or random.
        // Real implementation requires checking against answer key.
        const isCorrect = content.correct_option !== undefined ? quizAnswer === content.correct_option : true;
        const score = isCorrect ? 100 : 0;

        try {
            await dailyTaskAPI.completeTask(taskId, score);
            setCompletionSuccess(true);
            setTimeout(() => router.push('/dashboard'), 2000);
        } catch (e) {
            console.error("Completion failed", e);
        } finally {
            setIsCompleting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-gray-400">
                <IconLoader2 size={48} className="animate-spin text-cyan-500 mb-4" />
                <p>Loading your task...</p>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-gray-400">
                <p>Task not found.</p>
                <button onClick={() => router.push('/dashboard')} className="mt-4 text-cyan-400 hover:underline">Return to Dashboard</button>
            </div>
        );
    }

    if (completionSuccess) {
        return (
            <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-white">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="p-6 bg-green-500/20 rounded-full mb-6"
                >
                    <IconTrophy size={64} className="text-green-500" />
                </motion.div>
                <h2 className="text-3xl font-bold mb-2">Task Completed!</h2>
                <p className="text-gray-400">Great job! Redirecting to dashboard...</p>
            </div>
        );
    }

    // --- RENDER CODING TASK ---
    if (task.task_type === 'coding') {
        return (
            <div className="flex flex-col h-screen bg-neutral-950 text-white">
                <div className="h-16 border-b border-white/10 flex items-center px-6 justify-between bg-neutral-900/50">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-lg">
                            <IconArrowLeft size={20} className="text-gray-400" />
                        </button>
                        <div>
                            <h1 className="font-bold text-lg flex items-center gap-2">
                                <IconCode className="text-blue-400" size={20} />
                                {task.title}
                            </h1>
                            <span className="text-xs text-blue-400 font-mono px-2 py-0.5 bg-blue-500/10 rounded border border-blue-500/20">
                                {task.difficulty}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 flex overflow-hidden">
                    <div className="w-1/3 border-r border-white/5 overflow-y-auto p-4 bg-neutral-900/30">
                        <ProblemDisplay problem={content || { title: task.title, description: "Problem description loading..." }} compact={true} />
                    </div>
                    <div className="flex-1 flex flex-col bg-neutral-950">
                        <div className="flex-1 overflow-hidden p-4">
                            <CodeEditor
                                problem={content}
                                onSubmissionComplete={(res) => setSubmission(res.submission)}
                            />
                        </div>
                        {submission && (
                            <div className="h-48 border-t border-white/10 p-4 bg-neutral-900/80 overflow-y-auto">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-bold">Execution Result</h3>
                                    <button
                                        onClick={handleCodingSubmit}
                                        disabled={isCompleting}
                                        className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 disabled:opacity-50"
                                    >
                                        {isCompleting ? <IconLoader2 className="animate-spin" size={16} /> : <IconCheck size={16} />}
                                        Complete Task
                                    </button>
                                </div>
                                <TestResults submission={submission} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDER APIITUDE / QUIZ TASK ---
    if (task.task_type === 'aptitude') {
        // Mock Quiz content if content is missing structure
        const qContent = content || {
            question: "What is the logical next step in the series: 2, 4, 8, 16...?",
            options: ["20", "24", "32", "64"],
            correct_option: 2
        };

        return (
            <div className="min-h-screen bg-neutral-950 text-white flex flex-col">
                <div className="h-16 border-b border-white/10 flex items-center px-6 justify-between bg-neutral-900/50">
                    <div className="flex items-center gap-4">
                        <button onClick={() => router.back()} className="p-2 hover:bg-white/5 rounded-lg">
                            <IconArrowLeft size={20} className="text-gray-400" />
                        </button>
                        <div>
                            <h1 className="font-bold text-lg flex items-center gap-2">
                                <IconBrain className="text-purple-400" size={20} />
                                {task.title}
                            </h1>
                            <span className="text-xs text-purple-400 font-mono px-2 py-0.5 bg-purple-500/10 rounded border border-purple-500/20">
                                Aptitude
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 flex items-center justify-center p-6">
                    <div className="max-w-2xl w-full bg-neutral-900/50 border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                        {/* Background Deco */}
                        <div className="absolute top-0 right-0 p-32 bg-purple-500/5 rounded-full blur-[100px]" />

                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold mb-8 leading-relaxed">
                                {qContent.question || qContent.title}
                            </h2>

                            <div className="space-y-3 mb-8">
                                {qContent.options?.map((opt, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setQuizAnswer(idx)}
                                        className={`w-full p-4 rounded-xl text-left border transition-all flex items-center gap-4 ${quizAnswer === idx
                                                ? 'bg-purple-500/20 border-purple-500 text-purple-100'
                                                : 'bg-neutral-800/50 border-white/5 text-gray-400 hover:bg-neutral-800 hover:border-white/10'
                                            }`}
                                    >
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${quizAnswer === idx ? 'bg-purple-500 text-white' : 'bg-neutral-700 text-gray-400'
                                            }`}>
                                            {String.fromCharCode(65 + idx)}
                                        </div>
                                        {opt}
                                    </button>
                                ))}
                            </div>

                            <div className="flex justify-end">
                                <button
                                    onClick={handleQuizSubmit}
                                    disabled={quizAnswer === null || isCompleting}
                                    className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl font-bold text-white shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all disabled:opacity-50 disabled:shadow-none flex items-center gap-2"
                                >
                                    {isCompleting ? <IconLoader2 className="animate-spin" size={20} /> : <IconCheck size={20} />}
                                    Submit Answer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return <div>Unknown Task Type</div>;
}
