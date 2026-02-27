"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import {
    IconArrowRight,
    IconLoader2,
    IconMicrophone,
    IconPlus,
    IconEye,
    IconRefresh,
    IconTrash,
    IconClock,
    IconCalendar,
    IconFilePlus,
    IconRobot,
    IconTarget,
    IconBrain,
    IconChartBar,
    IconRocket
} from "@tabler/icons-react";
import ReadinessWizard from "./_components/ReadinessWizard";

export default function JobReadinessPage() {
    const router = useRouter();
    const [showWizard, setShowWizard] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hoveredItem, setHoveredItem] = useState(null);

    // Animation values
    const pulseValue = useMotionValue(0);
    const pulseOpacity = useTransform(pulseValue, [0, 1], [0.4, 0.8]);
    const pulseScale = useTransform(pulseValue, [0, 0.5, 1], [1, 1.05, 1]);

    useEffect(() => {
        setMounted(true);
        fetchHistory();

        const pulseAnimation = () => {
            pulseValue.set(0);
            setTimeout(() => {
                pulseValue.set(1);
            }, 100);
        };
        const pulseInterval = setInterval(pulseAnimation, 3000);
        pulseAnimation();
        return () => clearInterval(pulseInterval);
    }, []);

    const fetchHistory = async () => {
        try {
            const token = localStorage.getItem("backend_token");
            if (!token) {
                setLoading(false);
                return;
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job-readiness/history`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const resData = await response.json();
                if (resData.success) {
                    setHistory(resData.data);
                }
            }
        } catch (err) {
            console.error("Failed to fetch history:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this assessment?")) return;

        try {
            const token = localStorage.getItem("backend_token");
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job-readiness/session/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                setHistory(prev => prev.filter(item => item.id !== id));
            }
        } catch (err) {
            console.error("Delete failed:", err);
        }
    };

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3,
            },
        },
    };

    const headerVariants = {
        hidden: { opacity: 0, y: -50 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 15,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 15,
            },
        },
    };

    const letterAnimation = {
        hidden: { opacity: 0, y: 20 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: {
                delay: i * 0.08,
                type: "spring",
                stiffness: 100,
                damping: 15,
            },
        }),
    };

    if (!mounted) return null;

    const headerText = "Job Readiness tool";

    return (
        <div className="min-h-screen bg-gradient-to-b from-neutral-900 to-neutral-950 pb-16 font-sans">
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
                                <IconTarget size={40} className="text-white" />
                            </motion.div>
                            <div>
                                <motion.div className="flex items-baseline">
                                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent flex tracking-tight">
                                        {headerText.split("").map((char, index) => (
                                            <motion.span
                                                key={index}
                                                variants={letterAnimation}
                                                initial="hidden"
                                                animate="visible"
                                                custom={index}
                                            >
                                                {char === " " ? "\u00A0" : char}
                                            </motion.span>
                                        ))}
                                    </h1>
                                    <motion.span
                                        className="ml-3 text-[10px] uppercase tracking-wider font-bold bg-cyan-500/20 text-cyan-300 px-2.5 py-1 rounded border border-cyan-500/20"
                                        animate={{
                                            backgroundColor: [
                                                "rgba(6, 182, 212, 0.1)",
                                                "rgba(6, 182, 212, 0.3)",
                                                "rgba(6, 182, 212, 0.1)",
                                            ],
                                        }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                    >
                                        Professional
                                    </motion.span>
                                </motion.div>
                                <p className="text-gray-300 mt-2 text-base max-w-4xl leading-relaxed">
                                    Perfect your career preparation with our AI-powered readiness assessments. Practice for real-world scenarios, receive instant qualitative feedback, and identify your logical gaps. Get ready to ace your next role with personalized evaluations tailored to your career path.
                                </p>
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
                        {[
                            { icon: IconBrain, title: "Logical Depth", desc: "Adaptive questions based on logic.", color: "cyan" },
                            { icon: IconChartBar, title: "Qualitative Data", desc: "Detailed analysis and tips.", color: "blue" },
                            { icon: IconRocket, title: "Action Roadmap", desc: "Dynamic plan for identification.", color: "purple" },
                            { icon: IconRefresh, title: "Status Tracker", desc: "Monitor improvements over time.", color: "green" }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group cursor-default"
                                whileHover={{
                                    scale: 1.05,
                                    transition: { type: "spring", stiffness: 400, damping: 10 },
                                }}
                            >
                                <motion.div
                                    className={`w-10 h-10 bg-${feature.color}-500/20 rounded-lg flex items-center justify-center mb-3 text-${feature.color}-400 group-hover:bg-${feature.color}-500 group-hover:text-white transition-all`}
                                    whileHover={{ rotate: 10 }}
                                >
                                    <feature.icon className="h-5 w-5" />
                                </motion.div>
                                <h3 className="font-semibold text-white tracking-tight">{feature.title}</h3>
                                <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                                    {feature.desc}
                                </p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </motion.div>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
                <motion.div
                    className="flex justify-between items-center mb-10"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h2 className="text-2xl font-black text-white tracking-tight">
                        Your Previous Assessments
                    </h2>

                    <motion.button
                        className="flex items-center gap-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3.5 rounded-xl font-black shadow-xl shadow-cyan-500/10 text-sm uppercase tracking-widest"
                        whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(6, 182, 212, 0.3)" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowWizard(true)}
                    >
                        <IconPlus size={20} />
                        Start New Assessment
                        <motion.div
                            animate={{ x: [0, 4, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                            <IconArrowRight size={20} />
                        </motion.div>
                    </motion.button>
                </motion.div>

                {/* History Grid */}
                {loading ? (
                    <div className="flex flex-col justify-center items-center py-20 bg-neutral-900/40 rounded-[3rem] border border-neutral-800">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                        >
                            <IconLoader2 className="text-cyan-400" size={56} />
                        </motion.div>
                        <p className="mt-6 text-neutral-500 font-bold uppercase tracking-widest text-xs">Fetching Data...</p>
                    </div>
                ) : history.length === 0 ? (
                    <motion.div
                        className="text-center py-24 bg-neutral-900/50 rounded-[3rem] border border-neutral-800 relative overflow-hidden"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/[0.02] to-transparent pointer-events-none" />
                        <IconFilePlus className="mx-auto text-neutral-800 mb-8" size={80} />
                        <h3 className="text-2xl font-black text-white mb-4 tracking-tight">
                            No Previous Assessments
                        </h3>
                        <p className="text-neutral-500 mb-10 text-lg font-medium max-w-md mx-auto">
                            Start your first AI-scan to unlock your professional readiness score.
                        </p>
                        <motion.button
                            className="bg-white/5 hover:bg-white/10 text-cyan-400 px-10 py-5 rounded-2xl font-black border border-white/5 tracking-widest uppercase text-xs transition-all shadow-xl"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowWizard(true)}
                        >
                            Check Readiness Now
                        </motion.button>
                    </motion.div>
                ) : (
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-10"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {history.map((interview) => (
                            <motion.div
                                key={interview.id}
                                className="bg-[#121214] border border-white/5 rounded-[2.5rem] overflow-hidden relative group hover:border-cyan-500/30 transition-all duration-300 flex flex-col items-center p-8 shadow-2xl"
                                variants={itemVariants}
                                onMouseEnter={() => setHoveredItem(interview.id)}
                                onMouseLeave={() => setHoveredItem(null)}
                            >
                                {/* Role Header */}
                                <h3 className="font-black text-white text-xl tracking-tight leading-tight text-center mb-6 h-14 flex items-center justify-center line-clamp-2 w-full">
                                    {interview.target_role}
                                </h3>

                                {/* Gauge Metric */}
                                <div className="relative w-40 h-40 mb-8 flex items-center justify-center">
                                    {interview.status === 'completed' ? (
                                        <>
                                            {/* Glow */}
                                            <div className="absolute inset-0 bg-purple-500/20 blur-3xl rounded-full" />

                                            <svg className="w-full h-full transform -rotate-90 drop-shadow-[0_0_10px_rgba(168,85,247,0.4)]">
                                                {/* Track */}
                                                <circle
                                                    cx="80"
                                                    cy="80"
                                                    r="70"
                                                    stroke="#27272a"
                                                    strokeWidth="12"
                                                    fill="transparent"
                                                    strokeLinecap="round"
                                                />
                                                {/* Progress Arc */}
                                                <motion.circle
                                                    cx="80"
                                                    cy="80"
                                                    r="70"
                                                    stroke="url(#gradient)"
                                                    strokeWidth="12"
                                                    fill="transparent"
                                                    strokeDasharray={440}
                                                    initial={{ strokeDashoffset: 440 }}
                                                    animate={{ strokeDashoffset: 440 - (440 * (interview.score / 1000)) }}
                                                    transition={{ duration: 1.5, ease: "easeOut" }}
                                                    strokeLinecap="round"
                                                />
                                                <defs>
                                                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                                        <stop offset="0%" stopColor="#a855f7" />
                                                        <stop offset="100%" stopColor="#d946ef" />
                                                    </linearGradient>
                                                </defs>
                                            </svg>
                                            <div className="absolute inset-0 flex items-center justify-center flex-col">
                                                <span className="text-4xl font-black text-white tracking-tighter drop-shadow-md">
                                                    {interview.score}
                                                </span>
                                            </div>
                                        </>
                                    ) : (
                                        <div className="w-full h-full rounded-full border-4 border-dashed border-neutral-700 flex items-center justify-center">
                                            <span className="text-neutral-500 font-bold uppercase tracking-widest text-xs">Pending</span>
                                        </div>
                                    )}
                                </div>

                                {/* Meta Info */}
                                <div className="w-full grid grid-cols-2 gap-4 text-center mt-auto">
                                    <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                                        <div className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider mb-1">Date</div>
                                        <div className="text-xs text-neutral-300 font-mono">
                                            {new Date(interview.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </div>
                                    </div>
                                    <div className="bg-white/5 rounded-2xl p-3 border border-white/5">
                                        <div className="text-neutral-500 text-[10px] font-bold uppercase tracking-wider mb-1">Status</div>
                                        <div className={`text-xs font-bold ${interview.status === 'completed' ? 'text-green-400' : 'text-yellow-500'}`}>
                                            {interview.status === 'completed' ? 'Done' : 'In Progress'}
                                        </div>
                                    </div>
                                </div>

                                {/* Overlay Actions */}
                                <motion.div
                                    className="absolute inset-0 bg-[#0a0a0c]/95 flex flex-col items-center justify-center gap-4 transition-all z-20"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: hoveredItem === interview.id ? 1 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {interview.status === 'completed' ? (
                                        <motion.button
                                            className="w-48 py-4 bg-white text-black rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:scale-105 transition-transform"
                                            onClick={() => {
                                                localStorage.setItem(`assessment_result_${interview.id}`, JSON.stringify({
                                                    score: interview.score,
                                                    feedback: interview.feedback,
                                                    timestamp: interview.created_at
                                                }));
                                                router.push(`/dashboard/job-readiness/result/${interview.id}`);
                                            }}
                                        >
                                            <IconEye size={18} />
                                            View Report
                                        </motion.button>
                                    ) : (
                                        <motion.button
                                            className="w-48 py-4 bg-yellow-500 text-black rounded-xl font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:scale-105 transition-transform"
                                            onClick={() => router.push(`/dashboard/job-readiness/assessment/${interview.id}`)}
                                        >
                                            <IconRefresh size={18} />
                                            Resume
                                        </motion.button>
                                    )}

                                    <button
                                        onClick={() => handleDelete(interview.id)}
                                        className="text-neutral-500 hover:text-red-500 transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest mt-2"
                                    >
                                        <IconTrash size={14} /> Remove
                                    </button>
                                </motion.div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}

                {/* Methodology Section */}
                <div className="mt-8 border-t border-white/10 pt-16 pb-10">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-neutral-800 rounded-2xl text-neutral-400">
                            <IconTarget size={24} />
                        </div>
                        <h3 className="text-2xl font-black text-white tracking-tight">How we calculate your score</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-[#121214] p-8 rounded-[2rem] border border-white/5">
                            <div className="text-cyan-400 font-black text-lg mb-3">01. Verbal & Aptitude</div>
                            <p className="text-neutral-400 text-sm leading-relaxed">
                                We analyze your logical reasoning and communication clarity through adaptive MCQ patterns, weighting 300 points of your score based on accuracy and speed.
                            </p>
                        </div>
                        <div className="bg-[#121214] p-8 rounded-[2rem] border border-white/5">
                            <div className="text-purple-400 font-black text-lg mb-3">02. Technical Depth</div>
                            <p className="text-neutral-400 text-sm leading-relaxed">
                                Role-specific technical questions evaluate your core knowledge. This section contributes 350 points, focusing on domain expertise relevant to the target job.
                            </p>
                        </div>
                        <div className="bg-[#121214] p-8 rounded-[2rem] border border-white/5">
                            <div className="text-green-400 font-black text-lg mb-3">03. Code Quality</div>
                            <p className="text-neutral-400 text-sm leading-relaxed">
                                Your coding solution is analyzed for efficiency, syntax, and logic. Our AI evaluates edge cases and optimization, awarding the final 350 points.
                            </p>
                        </div>
                    </div>
                </div>
            </div>


            {/* Wizard Modal */}
            <AnimatePresence>
                {showWizard && (
                    <ReadinessWizard onClose={() => setShowWizard(false)} />
                )}
            </AnimatePresence>
        </div >
    );
}
