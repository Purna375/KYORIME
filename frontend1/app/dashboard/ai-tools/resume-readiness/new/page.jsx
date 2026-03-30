"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    IconUpload,
    IconFileText,
    IconX,
    IconArrowRight,
    IconLoader2,
    IconBriefcase,
    IconArrowLeft
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function NewAnalysisPage() {
    const [file, setFile] = useState(null);
    const [role, setRole] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef(null);
    const router = useRouter();
    const { backendToken: token } = useAuth(); // AuthContext provides backendToken

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            validateAndSetFile(e.target.files[0]);
        }
    };

    const validateAndSetFile = (file) => {
        const validTypes = ['application/pdf', 'text/plain'];
        if (!validTypes.includes(file.type)) {
            setError("Please upload a PDF or Text file.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError("File size must be less than 5MB.");
            return;
        }
        setError("");
        setFile(file);
    };

    const handleSubmit = async () => {
        if (!file || !role) {
            setError("Please provide both a resume and a target role.");
            return;
        }

        setIsLoading(true);
        setError("");

        const formData = new FormData();
        formData.append('resume', file);
        formData.append('role', role);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/resume-readiness/analyze`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                const analysisId = data.data.id;
                // Navigate to report page
                router.push(`/dashboard/ai-tools/resume-readiness/report/${analysisId}`);
            } else {
                setError(data.error || "Failed to analyze resume.");
            }
        } catch (err) {
            console.error(err);
            setError("Network error. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-neutral-950 text-white p-8 font-sans">
            <div className="max-w-3xl mx-auto">
                {/* Back Button */}
                <Link href="/dashboard/ai-tools/resume-readiness" className="flex items-center text-gray-400 hover:text-cyan-400 mb-8 transition-colors w-fit">
                    <IconArrowLeft size={20} className="mr-2" />
                    Back to Dashboard
                </Link>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
                >
                    {/* Background decorations */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">New Analysis</h1>
                    <p className="text-gray-400 mb-8">Upload your resume and specify the role you're applying for.</p>

                    <div className="space-y-8">
                        {/* Role Input */}
                        <div>
                            <label className="block text-gray-300 font-medium mb-2 flex items-center gap-2">
                                <IconBriefcase size={18} className="text-cyan-400" />
                                Target Job Role
                            </label>
                            <input
                                type="text"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                placeholder="e.g. Senior Backend Engineer, Product Manager"
                                className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all placeholder-gray-600"
                            />
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-gray-300 font-medium mb-2 flex items-center gap-2">
                                <IconFileText size={18} className="text-cyan-400" />
                                Resume (PDF)
                            </label>

                            {!file ? (
                                <div
                                    className={`
                                        border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all
                                        ${dragActive ? 'border-cyan-500 bg-cyan-500/5' : 'border-neutral-700 hover:border-cyan-500/50 hover:bg-neutral-800/50'}
                                    `}
                                    onDragEnter={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDragOver={handleDrag}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mb-4 text-cyan-400">
                                        <IconUpload size={32} />
                                    </div>
                                    <p className="text-gray-300 font-bold mb-1">Click to upload or drag and drop</p>
                                    <p className="text-gray-500 text-sm">PDF or TXT (Max 5MB)</p>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".pdf,.txt"
                                        className="hidden"
                                        onChange={handleChange}
                                    />
                                </div>
                            ) : (
                                <div className="bg-neutral-800 border border-neutral-700 rounded-xl p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-3 bg-red-500/10 rounded-lg text-red-500">
                                            <IconFileText size={24} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-white max-w-[200px] truncate">{file.name}</p>
                                            <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setFile(null)}
                                        className="p-2 hover:bg-neutral-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                                    >
                                        <IconX size={20} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Error Message */}
                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm"
                                >
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Submit Button */}
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading || !file || !role}
                            className={`
                                w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all
                                ${isLoading || !file || !role
                                    ? 'bg-neutral-800 text-gray-500 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:shadow-lg hover:shadow-cyan-500/25 active:scale-[0.99]'}
                            `}
                        >
                            {isLoading ? (
                                <>
                                    <IconLoader2 size={24} className="animate-spin" />
                                    Analyzing Resume...
                                </>
                            ) : (
                                <>
                                    Start Analysis
                                    <IconArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

