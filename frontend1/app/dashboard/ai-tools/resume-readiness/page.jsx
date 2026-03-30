"use client";

import React, { useState, useEffect, useRef } from "react";
import {
    IconClipboardCheck,
    IconPlus,
    IconTrash,
    IconArrowRight,
    IconTarget,
    IconChartBar,
    IconBulb,
    IconLayoutGrid,
    IconLayoutList,
    IconSearch,
    IconCheck,
    IconBrain
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

import AlertDialog from "@/components/ui/AlertDialog";

export default function ResumeReadinessPage() {
    // State
    const [analyses, setAnalyses] = useState([]);
    const [viewMode, setViewMode] = useState("grid");
    const [searchTerm, setSearchTerm] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [sortBy, setSortBy] = useState("date");
    const [sortOrder, setSortOrder] = useState("desc");
    const [hoveredCard, setHoveredCard] = useState(null);
    const searchInputRef = useRef(null);
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const { backendToken: token } = useAuth(); // AuthContext provides backendToken

    // Alert Dialog State
    const [alertConfig, setAlertConfig] = useState({
        isOpen: false,
        title: "",
        message: "",
        type: "info",
        onConfirm: null,
        confirmText: "",
        cancelText: ""
    });

    const showAlert = (config) => {
        setAlertConfig({
            isOpen: true,
            cancelText: "Cancel",
            confirmText: "Confirm",
            ...config
        });
    };

    const closeAlert = () => {
        setAlertConfig(prev => ({ ...prev, isOpen: false }));
    };

    // Load Data
    useEffect(() => {
        const fetchAnalyses = async () => {
            if (!token) return;

            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/resume-readiness/history`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    if (data.success) {
                        setAnalyses(data.data);
                    }
                } else {
                    console.error("Failed to fetch analyses");
                }
            } catch (error) {
                console.error("Error fetching analyses:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchAnalyses();
    }, [token]);

    // Filter and Sort
    const filteredAnalyses = analyses.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const sortedAnalyses = [...filteredAnalyses].sort((a, b) => {
        if (sortBy === "date") {
            return sortOrder === "asc"
                ? new Date(a.date) - new Date(b.date)
                : new Date(b.date) - new Date(a.date);
        }
        return 0; // Default
    });

    // Animation Variants (Reusing from ResumeBuilder for consistency)
    const headerVariants = {
        hidden: { opacity: 0, y: -50 },
        visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.3 } }
    };

    const featureCardVariants = {
        hidden: { opacity: 0, scale: 0.8 },
        visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } },
        hover: { scale: 1.05, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)", transition: { duration: 0.2 } }
    };

    const cardVariants = {
        hidden: { opacity: 0, scale: 0.9, y: 20 },
        visible: (i) => ({ opacity: 1, scale: 1, y: 0, transition: { delay: i * 0.05, type: "spring", stiffness: 150, damping: 20 } }),
        hover: { y: -5, boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)", backgroundColor: "rgb(38, 38, 38)", borderColor: "rgb(0, 220, 255)", transition: { y: { type: "spring", stiffness: 300 }, boxShadow: { duration: 0.2 } } },
        tap: { scale: 0.98 }
    };

    const handleCreateNew = () => {
        router.push('/dashboard/ai-tools/resume-readiness/new');
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-neutral-900 to-neutral-950 pb-16">

            <AlertDialog
                isOpen={alertConfig.isOpen}
                onClose={closeAlert}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onConfirm={alertConfig.onConfirm}
                confirmText={alertConfig.confirmText}
                cancelText={alertConfig.cancelText}
            />

            {/* Animated Background */}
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
                        {/* Title Area */}
                        <div className="flex items-center">
                            <motion.div
                                className="mr-4 p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-lg"
                                animate={{ rotate: [0, 10, -10, 10, 0] }}
                                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <IconClipboardCheck className="text-4xl text-white" />
                            </motion.div>
                            <div>
                                <div className="flex items-baseline">
                                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent">
                                        Resume Readiness
                                    </h1>
                                    <motion.span
                                        className="ml-3 text-xs uppercase tracking-wider font-bold bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded"
                                        animate={{ backgroundColor: ["rgba(6, 182, 212, 0.2)", "rgba(6, 182, 212, 0.4)", "rgba(6, 182, 212, 0.2)"] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                    >
                                        AI Intelligence
                                    </motion.span>
                                </div>
                                <p className="text-gray-300 mt-2 text-lg">
                                    Validate your skills against job roles with evidence-based AI scoring
                                </p>
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    placeholder="Search analyses..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onFocus={() => setIsSearchFocused(true)}
                                    onBlur={() => setIsSearchFocused(false)}
                                    className="bg-neutral-800/80 border border-neutral-700 rounded-lg pl-4 pr-10 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-white"
                                />
                                <motion.span
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                                    animate={{ scale: isSearchFocused ? 1.2 : 1, color: isSearchFocused ? "rgba(6, 182, 212, 1)" : "rgba(156, 163, 175, 1)" }}
                                >
                                    <IconSearch className="w-5 h-5" />
                                </motion.span>
                            </div>

                            <div className="flex bg-neutral-800 rounded-lg border border-neutral-700 overflow-hidden">
                                <button
                                    className={`p-2 ${viewMode === 'grid' ? 'bg-neutral-700 text-cyan-400' : 'text-gray-400'}`}
                                    onClick={() => setViewMode('grid')}
                                >
                                    <IconLayoutGrid size={18} />
                                </button>
                                <button
                                    className={`p-2 ${viewMode === 'list' ? 'bg-neutral-700 text-cyan-400' : 'text-gray-400'}`}
                                    onClick={() => setViewMode('list')}
                                >
                                    <IconLayoutList size={18} />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Feature Cards Grid */}
                    <motion.div
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10"
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {[
                            { title: "Role-Based", desc: "Targeted evaluation", icon: <IconTarget size={20} />, color: "cyan" },
                            { title: "Evidence Check", desc: "Validates skill proofs", icon: <IconCheck size={20} />, color: "blue" },
                            { title: "Smart Scoring", desc: "Readiness Score (0-100)", icon: <IconChartBar size={20} />, color: "purple" },
                            { title: "Actionable Tips", desc: "Improvement guidance", icon: <IconBulb size={20} />, color: "green" }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group hover:border-cyan-500/30 transition-colors"
                                variants={featureCardVariants}
                                whileHover="hover"
                            >
                                <div className={`w-10 h-10 bg-${feature.color}-500/20 rounded-lg flex items-center justify-center mb-3 text-${feature.color}-400 group-hover:bg-${feature.color}-500 group-hover:text-white transition-all`}>
                                    {feature.icon}
                                </div>
                                <h3 className="font-semibold text-white">{feature.title}</h3>
                                <p className="text-gray-400 text-sm mt-1">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </motion.div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">

                {/* Section Header */}
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-white">
                            Your Analyses
                            <span className="ml-2 text-sm font-medium text-gray-400">({analyses.length})</span>
                        </h2>
                        <p className="text-gray-400 text-sm">Sorted by last updated ↓</p>
                    </div>

                    <motion.button
                        onClick={handleCreateNew}
                        className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-5 py-2.5 rounded-lg font-medium shadow-lg hover:shadow-cyan-500/20 transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <IconPlus size={18} />
                        Check New Resume
                        <IconArrowRight size={18} className="ml-1" />
                    </motion.button>
                </div>

                {/* Analyses Grid */}
                <motion.div
                    className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {sortedAnalyses.length === 0 ? (
                        <div className="col-span-full text-center py-20 bg-neutral-900/50 rounded-2xl border border-neutral-800">
                            <IconBrain className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-400">No analyses found</h3>
                            <p className="text-gray-500">Create a new check to get started.</p>
                        </div>
                    ) : (
                        sortedAnalyses.map((item, index) => (
                            <motion.div
                                key={item.id}
                                custom={index}
                                variants={cardVariants}
                                whileHover="hover"
                                whileTap="tap"
                                className={`
                  bg-neutral-900 border border-neutral-800 rounded-xl p-5 cursor-pointer relative overflow-hidden group
                  ${viewMode === 'list' ? 'flex items-center justify-between' : ''}
                `}
                                onClick={() => router.push(`/dashboard/ai-tools/resume-readiness/report/${item.id}`)}
                            >
                                <div>
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-lg text-white group-hover:text-cyan-400 transition-colors">{item.title}</h3>
                                        {viewMode === 'grid' && (
                                            <button
                                                className="text-gray-500 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    showAlert({
                                                        title: "Delete Analysis",
                                                        message: "Are you sure you want to delete this analysis? This action cannot be undone.",
                                                        type: "warning",
                                                        confirmText: "Delete",
                                                        onConfirm: async () => {
                                                            try {
                                                                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/resume-readiness/${item.id}`, {
                                                                    method: 'DELETE',
                                                                    headers: {
                                                                        'Authorization': `Bearer ${token}`
                                                                    }
                                                                });

                                                                if (response.ok) {
                                                                    const data = await response.json();
                                                                    if (data.success) {
                                                                        setAnalyses(prev => prev.filter(analysis => analysis.id !== item.id));
                                                                        showAlert({
                                                                            title: "Deleted",
                                                                            message: "Analysis deleted successfully.",
                                                                            type: "success"
                                                                        });
                                                                    } else {
                                                                        throw new Error(data.error || 'Failed to delete');
                                                                    }
                                                                } else {
                                                                    throw new Error('Failed to delete');
                                                                }
                                                            } catch (error) {
                                                                console.error(error);
                                                                showAlert({
                                                                    title: "Error",
                                                                    message: "Failed to delete analysis. Please try again.",
                                                                    type: "error"
                                                                });
                                                            }
                                                        }
                                                    });
                                                }}
                                            >
                                                <IconTrash size={16} />
                                            </button>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2 text-sm mb-3">
                                        <span className="bg-neutral-800 text-gray-300 px-2 py-0.5 rounded border border-neutral-700">
                                            {item.role}
                                        </span>
                                        <span className={`px-2 py-0.5 rounded border text-xs font-bold ${item.score >= 70 ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                            item.score >= 50 ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                                'bg-red-500/10 text-red-400 border-red-500/20'
                                            }`}>
                                            Score: {item.score}
                                        </span>
                                    </div>

                                    <p className="text-gray-500 text-xs">
                                        Analyzed on {new Date(item.date).toLocaleDateString()}
                                    </p>
                                </div>

                                {viewMode === 'list' && (
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-white">{item.score}</div>
                                            <div className="text-xs text-gray-500">Score</div>
                                        </div>
                                        <IconArrowRight className="text-gray-600 group-hover:text-cyan-400" />
                                    </div>
                                )}

                                {viewMode === 'grid' && (
                                    <div className="mt-4 pt-4 border-t border-neutral-800 flex justify-between items-center bg-transparent">
                                        <span className="text-xs text-cyan-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                            View Report <IconArrowRight size={14} />
                                        </span>
                                    </div>
                                )}
                            </motion.div>
                        ))
                    )}
                </motion.div>

            </div>
        </div>
    );
}

