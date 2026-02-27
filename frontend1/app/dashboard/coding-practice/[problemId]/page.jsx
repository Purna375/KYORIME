"use client";

import React, { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
    IconCode,
    IconX,
    IconCheck,
    IconLoader2
} from "@tabler/icons-react";
import ProblemDisplay from "@/components/CodingPractice/ProblemDisplay";
import CodeEditor from "@/components/CodingPractice/CodeEditor";
import TestResults from "@/components/CodingPractice/TestResults";
import FeedbackPanel from "@/components/CodingPractice/FeedbackPanel";
import codingPracticeAPI from "@/lib/codingPracticeAPI";

export default function ProblemSolvePage() {

    const params = useParams();
    const searchParams = useSearchParams();
    const problemId = params.problemId;
    const initialView = searchParams.get("view");

    // State
    const [problem, setProblem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submission, setSubmission] = useState(null);
    const [isResultView, setIsResultView] = useState(false);

    useEffect(() => {
        if (problemId) {
            loadProblem();
        }
    }, [problemId]);

    const loadProblem = async () => {
        setLoading(true);
        try {
            const result = await codingPracticeAPI.getProblem(problemId);
            if (result.success) {
                setProblem(result.problem);

                // Handle Result View - Fetch Submission
                if (initialView === "result") {
                    setIsResultView(true);
                    try {
                        // Since we don't have a direct endpoint for "latest submission by problemId",
                        // we fetch "mine" problems and find this one to get the submission ID.
                        const problemsRes = await codingPracticeAPI.getProblems({ mine: true });
                        if (problemsRes.success) {
                            const myProblem = problemsRes.problems.find(p => p.problem_id === problemId);
                            if (myProblem && myProblem.lastSubmissionId) {
                                const submissionRes = await codingPracticeAPI.getSubmissionResults(myProblem.lastSubmissionId);
                                if (submissionRes.success) {
                                    setSubmission(submissionRes.submission);
                                }
                            }
                        }
                    } catch (subErr) {
                        console.error("Failed to load submission:", subErr);
                    }
                }
            } else {
                console.error("Failed to load problem");
            }
        } catch (err) {
            console.error("Error loading problem:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmissionComplete = (result) => {
        setSubmission(result.submission);
    };

    const handleFinalSubmit = async () => {
        if (!submission) return;
        setIsResultView(true);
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
            <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-gray-400">
                <IconLoader2 size={48} className="animate-spin mb-4 text-cyan-500" />
                <p>Loading challenge...</p>
            </div>
        );
    }

    if (!problem) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-950 text-gray-400">
                <p>Problem not found.</p>
                <Link href="/dashboard/coding-practice" className="mt-4 text-cyan-400 hover:underline">
                    Return to Coding Practice
                </Link>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] bg-neutral-950 flex flex-col">
            {/* Header */}
            <div className="bg-neutral-900 border-b border-neutral-800 p-4 flex items-center justify-between shrink-0 shadow-md z-10">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-cyan-500/10 rounded-lg">
                        <IconCode className="text-cyan-400" size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">{problem.title}</h2>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                            <span className={`px-2 py-0.5 rounded text-xs border ${getDifficultyColor(problem.difficulty)}`}>
                                {problem.difficulty}
                            </span>
                            <span>•</span>
                            <span>Time Limit: {problem.time_limit}ms</span>
                            {isResultView && <span className="text-cyan-400 ml-2 font-medium">(Viewing Result)</span>}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Link
                        href="/dashboard/coding-practice"
                        className="flex items-center gap-2 px-4 py-2 bg-neutral-800 text-gray-400 hover:bg-neutral-700 hover:text-white rounded-lg transition-colors border border-neutral-700"
                    >
                        <IconX size={18} />
                        {isResultView ? "Close" : "Exit"}
                    </Link>
                </div>
            </div>

            {/* Main Layout - Split View */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Panel - Problem Description */}
                <div className="w-1/3 border-r border-neutral-800 overflow-y-auto custom-scrollbar p-6 bg-neutral-900/50">
                    <ProblemDisplay problem={problem} compact={true} />
                </div>

                {/* Right Panel - Editor & Results */}
                <div className="flex-1 flex flex-col overflow-hidden bg-neutral-950">
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6">

                        {/* Code Editor */}
                        <CodeEditor
                            problem={problem}
                            onSubmissionComplete={handleSubmissionComplete}
                            initialCode={submission?.code}
                            initialLanguage={submission?.language}
                            readOnly={isResultView}
                        />

                        {/* Results Area */}
                        {submission && (
                            <div className="mt-8 space-y-6">
                                <TestResults submission={submission} />

                                {/* In Solve View: Show Submit Button */}
                                {!isResultView && (
                                    <div className="flex justify-end pt-4 border-t border-neutral-800">
                                        <motion.button
                                            onClick={handleFinalSubmit}
                                            className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg text-lg hover:shadow-green-500/20"
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                        >
                                            <IconCheck size={20} />
                                            Submit Solution & Get Feedback
                                        </motion.button>
                                    </div>
                                )}

                                {/* In Result View: Show Feedback Panel */}
                                {isResultView && (
                                    <FeedbackPanel submissionId={submission.submission_id} />
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(23, 23, 23, 0.5);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(96, 165, 250, 0.3);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(96, 165, 250, 0.5);
        }
      `}</style>
        </div>
    );
}
