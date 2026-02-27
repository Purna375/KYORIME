"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    IconTrophy,
    IconTarget,
    IconBrain,
    IconCode,
    IconArrowRight,
    IconDownload,
    IconHome,
    IconRefresh,
    IconCheck,
    IconX,
    IconAlertCircle,
    IconBulb,
    IconListCheck,
    IconStar
} from "@tabler/icons-react";

export default function ResultPage() {
    const { id } = useParams();
    const router = useRouter();
    const [result, setResult] = useState(null);
    const [assessmentData, setAssessmentData] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            const storedResult = localStorage.getItem(`assessment_result_${id}`);
            const storedAssessment = localStorage.getItem(`assessment_${id}`);

            if (storedResult && storedAssessment) {
                setResult(JSON.parse(storedResult));
                setAssessmentData(JSON.parse(storedAssessment));
                return;
            }

            // If not in localStorage, fetch from API
            try {
                const token = localStorage.getItem("backend_token");
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job-readiness/session/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const resData = await response.json();
                    if (resData.success) {
                        const session = resData.data;
                        setResult({
                            score: session.score,
                            feedback: session.feedback,
                            timestamp: session.created_at
                        });
                        setAssessmentData(session.assessment_data);
                    } else {
                        router.push("/dashboard/job-readiness");
                    }
                } else {
                    router.push("/dashboard/job-readiness");
                }
            } catch (err) {
                console.error("Fetch session failed:", err);
                router.push("/dashboard/job-readiness");
            }
        };

        fetchData();
    }, [id]);

    if (!result || !assessmentData) {
        return (
            <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center">
                <div className="text-white">Loading results...</div>
            </div>
        );
    }

    const feedback = result.feedback || {};
    const score = result.score || 0;

    const getScoreColor = (s) => {
        if (s >= 800) return "text-green-400";
        if (s >= 600) return "text-yellow-400";
        return "text-red-400";
    };

    const getScoreBg = (s) => {
        if (s >= 800) return "from-green-500 to-emerald-600";
        if (s >= 600) return "from-yellow-500 to-orange-600";
        return "from-red-500 to-rose-600";
    };

    const getScoreMessage = (s) => {
        if (s >= 800) return "Excellent! You're job-ready!";
        if (s >= 600) return "Good effort! Some improvement needed.";
        return "Keep practicing to improve your skills.";
    };

    return (
        <div className="min-h-screen bg-[#0a0a0c] text-white p-8 font-sans">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <div className="w-24 h-24 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-cyan-500/20 rotate-12">
                        <IconTrophy size={48} className="text-white -rotate-12" />
                    </div>
                    <h1 className="text-5xl font-black mb-2 tracking-tighter">Assessment Complete!</h1>
                    <p className="text-neutral-500 text-lg">AI-Powered Readiness Report</p>
                </motion.div>

                {/* Hero Score Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-[#121214] border border-white/5 rounded-[3rem] p-16 mb-12 text-center relative overflow-hidden shadow-2xl"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10" />
                    <div className="relative z-10">
                        <p className="text-neutral-500 text-sm uppercase tracking-[0.3em] font-bold mb-6">Your Job Readiness Score</p>
                        <div className={`text-[10rem] leading-none font-black mb-6 tracking-tighter ${getScoreColor(score)}`}>
                            {score}<span className="text-4xl opacity-50 text-neutral-500 font-bold">/1000</span>
                        </div>
                        <p className="text-2xl text-neutral-300 font-medium mb-10 max-w-2xl mx-auto">{getScoreMessage(score)}</p>

                        <div className="flex justify-center gap-6">
                            <div className="bg-white/5 backdrop-blur-md px-10 py-5 rounded-3xl border border-white/5">
                                <p className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1 font-bold">Completed On</p>
                                <p className="font-bold text-lg">{new Date(result.timestamp).toLocaleDateString()}</p>
                            </div>
                            <div className="bg-white/5 backdrop-blur-md px-10 py-5 rounded-3xl border border-white/5">
                                <p className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1 font-bold">Session ID</p>
                                <p className="font-mono text-xs opacity-60 tracking-tighter">{id}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Section Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {['verbal', 'aptitude', 'technical', 'coding'].map((key, i) => {
                        const sectionData = feedback.sections?.[key] || {};
                        const sScore = sectionData.score || 0;

                        let Icon = IconBrain;
                        let color = "cyan";

                        if (key === 'coding') { Icon = IconCode; color = 'blue'; }
                        else if (key === 'technical') { Icon = IconTarget; color = 'purple'; }
                        else if (key === 'verbal') { Icon = IconCheck; color = 'emerald'; } // Use check or another icon if imported

                        return (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 + (i * 0.1) }}
                                className="bg-[#121214] border border-white/5 rounded-[2.5rem] p-8 hover:border-white/10 transition-all flex flex-col"
                            >
                                <div className="flex items-center gap-4 mb-6">
                                    <div className={`p-3 bg-${color}-500/10 rounded-2xl text-${color}-400`}>
                                        <Icon size={28} />
                                    </div>
                                    <h3 className="font-black text-xl capitalize tracking-tight">{key}</h3>
                                </div>
                                <div className={`text-5xl font-black mb-2 ${getScoreColor(sScore)}`}>
                                    {sScore}
                                </div>
                                <div className="mt-auto pt-6">
                                    <p className="text-sm text-neutral-400 leading-relaxed italic line-clamp-3 mb-4">
                                        "{sectionData.feedback || sectionData.review || 'Performance analyzed by AI'}"
                                    </p>
                                    <div className="bg-white/5 rounded-full h-2.5 overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${sScore / 10}%` }}
                                            transition={{ duration: 1.5, ease: "easeOut" }}
                                            className={`h-full bg-gradient-to-r ${getScoreBg(sScore)} shadow-[0_0_15px_rgba(0,229,255,0.3)]`}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Strengths & Weaknesses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 }}
                        className="bg-[#121214] border border-white/5 rounded-[3rem] p-10"
                    >
                        <h3 className="text-2xl font-black mb-8 flex items-center gap-4 text-green-400">
                            <div className="p-2 bg-green-400/10 rounded-xl"><IconStar size={24} /></div>
                            Core Strengths
                        </h3>
                        <ul className="space-y-4">
                            {feedback.strengths?.map((item, i) => (
                                <li key={i} className="flex items-start gap-4 p-5 bg-white/[0.02] rounded-2xl border border-white/[0.03]">
                                    <IconCheck className="text-green-400 mt-1 flex-shrink-0" size={20} />
                                    <span className="text-neutral-300 font-medium">{item}</span>
                                </li>
                            )) || <li className="text-neutral-500 italic">No data available</li>}
                        </ul>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.7 }}
                        className="bg-[#121214] border border-white/5 rounded-[3rem] p-10"
                    >
                        <h3 className="text-2xl font-black mb-8 flex items-center gap-4 text-orange-400">
                            <div className="p-2 bg-orange-400/10 rounded-xl"><IconBulb size={24} /></div>
                            Areas for Improvement
                        </h3>
                        <ul className="space-y-4">
                            {feedback.weaknesses?.map((item, i) => (
                                <li key={i} className="flex items-start gap-4 p-5 bg-white/[0.02] rounded-2xl border border-white/[0.03]">
                                    <IconAlertCircle className="text-orange-400 mt-1 flex-shrink-0" size={20} />
                                    <span className="text-neutral-300 font-medium">{item}</span>
                                </li>
                            )) || <li className="text-neutral-500 italic">No data available</li>}
                        </ul>
                    </motion.div>
                </div>

                {/* AI Action Plan */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="bg-gradient-to-br from-[#121214] to-cyan-500/[0.03] border border-white/5 rounded-[3.5rem] p-12 mb-12"
                >
                    <div className="flex items-center gap-4 mb-10">
                        <div className="p-3 bg-cyan-400/10 rounded-2xl text-cyan-400"><IconListCheck size={32} /></div>
                        <div>
                            <h3 className="text-3xl font-black tracking-tight">AI Recommended Action Plan</h3>
                            <p className="text-neutral-500">Curated steps based on your current readiness gaps</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {feedback.recommendations?.map((rec, i) => (
                            <div key={i} className="flex items-start gap-5 p-6 bg-white/[0.03] rounded-[2rem] border border-white/[0.05] hover:bg-white/[0.05] transition-all group">
                                <div className="w-10 h-10 rounded-full bg-cyan-500/10 text-cyan-500 flex items-center justify-center font-bold text-sm flex-shrink-0 group-hover:bg-cyan-500 group-hover:text-black transition-all">
                                    {i + 1}
                                </div>
                                <p className="text-neutral-300 font-bold text-lg pt-1.5 leading-tight">{rec}</p>
                            </div>
                        )) || <p className="text-neutral-500 italic">No recommendations available</p>}
                    </div>
                </motion.div>

                {/* Footer Actions */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="flex flex-wrap gap-6 justify-center pb-20"
                >
                    <button
                        onClick={() => router.push("/dashboard/job-readiness")}
                        className="flex items-center gap-3 px-10 py-5 bg-[#1a1a1c] hover:bg-[#222224] rounded-2xl font-black transition-all border border-white/5 active:scale-95"
                    >
                        <IconHome size={22} className="text-cyan-400" />
                        BACK TO DASHBOARD
                    </button>
                    <button
                        onClick={() => router.push(`/dashboard/job-readiness`)} // Return to start
                        className="flex items-center gap-3 px-10 py-5 bg-[#00e5ff] text-black rounded-2xl font-black transition-all shadow-xl shadow-cyan-500/20 hover:scale-105 active:scale-95"
                    >
                        <IconRefresh size={22} />
                        TAKE NEW ASSESSMENT
                    </button>
                </motion.div>
            </div>
        </div>
    );
}
