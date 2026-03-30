"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    IconTarget,
    IconFileUpload,
    IconArrowRight,
    IconLoader2,
    IconX,
    IconCheck,
    IconFileText
} from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function ReadinessWizard({ onClose }) {
    const router = useRouter();
    const { backendToken } = useAuth();
    const [step, setStep] = useState(1);
    const [role, setRole] = useState("");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingText, setLoadingText] = useState("Initializing...");

    // Submit to Backend
    const handleSubmit = async () => {
        if (!role || !file) return;

        setLoading(true);
        setStep(3);

        const stages = [
            "Analyzing Resume Structure...",
            "Extracting Key Skills...",
            "Identifying Target Role Requirements...",
            "Generating Aptitude Questions...",
            "Crafting Technical Challenges...",
            "Finalizing Assessment Matrix..."
        ];

        // Simulate initial loading feel
        setLoadingText(stages[0]);

        try {
            const formData = new FormData();
            formData.append('role', role);
            formData.append('resume', file);

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/job-readiness/init`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Authorization': `Bearer ${backendToken}`
                }
            });

            if (response.ok) {
                const resData = await response.json();
                if (resData.success) {
                    const sessionId = resData.data.sessionId || `session_${Date.now()}`;
                    localStorage.setItem(`assessment_${sessionId}`, JSON.stringify(resData.data));
                    setLoadingText("Assessment Ready!");
                    await new Promise(r => setTimeout(r, 500));
                    router.push(`/dashboard/job-readiness/assessment/${sessionId}`);
                    return;
                }
            }

            // Log the error for debugging
            const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
            console.error("Backend Error:", response.status, errorData);
            throw new Error(`Failed to generate: ${errorData.message || response.statusText}`);

        } catch (err) {
            console.error("API Failed, using fallback mock", err);

            // Fallback Mock Data for Demo
            const mockData = {
                aptitude: [
                    { id: 1, question: "If a project is delayed by 2 days every 5 days, how many days is it delayed in 20 days?", options: ["4", "6", "8", "10"], answer: 2 },
                    { id: 2, question: "Identify the next number: 2, 6, 12, 20, 30...?", options: ["40", "42", "44", "46"], answer: 1 },
                    { id: 3, question: "Which word does NOT belong?", options: ["Python", "Java", "HTML", "C++"], answer: 2 },
                    { id: 4, question: "Debugging is to Software as Proofreading is to...?", options: ["Reading", "Writing", "Editing", "Publishing"], answer: 1 },
                    { id: 5, question: "If A > B and B > C, then...?", options: ["A < C", "A = C", "A > C", "Unknown"], answer: 2 }
                ],
                technical: [
                    { id: 6, question: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n^2)", "O(1)"], answer: 1 },
                    { id: 7, question: "Which HTTP method is idempotent?", options: ["POST", "PUT", "PATCH", "CONNECT"], answer: 1 },
                    { id: 8, question: "In React, what hook handles side effects?", options: ["useState", "useMemo", "useEffect", "useCallback"], answer: 2 },
                    { id: 9, question: "What does SQL stand for?", options: ["Structured Question List", "Simple Query Language", "Structured Query Language", "System Query Logic"], answer: 2 },
                    { id: 10, question: "Which is NOT a valid JSON data type?", options: ["String", "Number", "Function", "Boolean"], answer: 2 }
                ],
                coding: {
                    title: "Two Sum",
                    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
                    starterCode: "function twoSum(nums, target) {\n  // Your code here\n}"
                }
            };

            // Simulate delay for effect if using mock
            for (let i = 1; i < stages.length; i++) {
                setLoadingText(stages[i]);
                await new Promise(r => setTimeout(r, 800));
            }

            const mockSessionId = `mock_${Date.now()}`;
            localStorage.setItem(`assessment_${mockSessionId}`, JSON.stringify(mockData));
            onClose();
            router.push(`/dashboard/job-readiness/assessment/${mockSessionId}`);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-neutral-900 border border-neutral-800 w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative"
            >
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-neutral-500 hover:text-white"
                >
                    <IconX size={20} />
                </button>

                {/* Progress Bar */}
                <div className="h-1 bg-neutral-800 w-full">
                    <motion.div
                        className="h-full bg-cyan-500"
                        initial={{ width: "0%" }}
                        animate={{ width: step === 1 ? "33%" : step === 2 ? "66%" : "100%" }}
                    />
                </div>

                <div className="p-8">
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <div className="w-12 h-12 bg-cyan-900/30 rounded-full flex items-center justify-center mb-6 text-cyan-400">
                                    <IconTarget size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2">Target Role</h2>
                                <p className="text-neutral-400 mb-6">
                                    What position are you aiming for? This helps us tailor the questions.
                                </p>
                                <input
                                    type="text"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    placeholder="e.g. Full Stack Developer, Data Scientist..."
                                    className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors"
                                    autoFocus
                                />
                                <div className="mt-8 flex justify-end">
                                    <button
                                        onClick={() => role && setStep(2)}
                                        disabled={!role}
                                        className="bg-white text-black px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Next <IconArrowRight size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <div className="w-12 h-12 bg-purple-900/30 rounded-full flex items-center justify-center mb-6 text-purple-400">
                                    <IconFileText size={24} />
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2">Upload Resume</h2>
                                <p className="text-neutral-400 mb-6">
                                    We'll extract your skills to verify if you really know what you claim.
                                </p>

                                <div className="border-2 border-dashed border-neutral-700 hover:border-cyan-500/50 rounded-xl p-8 transition-colors text-center relative group cursor-pointer bg-neutral-800/20">
                                    <input
                                        type="file"
                                        onChange={handleFileChange}
                                        accept=".pdf,.docx"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                    {file ? (
                                        <div className="flex flex-col items-center text-cyan-400">
                                            <IconCheck size={40} className="mb-2" />
                                            <p className="font-medium text-white">{file.name}</p>
                                            <p className="text-sm text-cyan-500/70 mt-1">Ready to upload</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center text-neutral-500 group-hover:text-cyan-400 transition-colors">
                                            <IconFileUpload size={40} className="mb-2" />
                                            <p className="font-medium">Click to upload or drag & drop</p>
                                            <p className="text-sm text-neutral-600 mt-1">PDF or DOCX (Max 5MB)</p>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-8 flex justify-between">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="text-neutral-400 hover:text-white font-medium"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={handleSubmit}
                                        disabled={!file}
                                        className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50 disabled:grayscale"
                                    >
                                        Start Assessment <IconArrowRight size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center py-10"
                            >
                                <div className="relative w-24 h-24 mb-8">
                                    <div className="absolute inset-0 border-4 border-neutral-800 rounded-full"></div>
                                    <motion.div
                                        className="absolute inset-0 border-4 border-t-cyan-500 border-r-transparent border-b-blue-500 border-l-transparent rounded-full"
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                                    />
                                    <IconLoader2 size={40} className="absolute inset-0 m-auto text-white animate-pulse" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">AI is working...</h3>

                                <motion.p
                                    key={loadingText}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="text-cyan-400 font-mono text-sm"
                                >
                                    {loadingText}
                                </motion.p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}

