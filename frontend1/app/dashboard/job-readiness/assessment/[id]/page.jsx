"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Editor from "@monaco-editor/react";
import {
    IconClock,
    IconCheck,
    IconAlertTriangle,
    IconCode,
    IconBrain,
    IconMathFunction,
    IconArrowRight,
    IconArrowLeft,
    IconFlag,
    IconLoader2,
    IconCircleCheck,
    IconRocket,
    IconListCheck,
    IconAlertCircle
} from "@tabler/icons-react";
import { toast } from 'react-toastify';

export default function AssessmentPage() {
    const { id } = useParams();
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [currentSection, setCurrentSection] = useState(0); // 0: aptitude, 1: technical, 2: coding
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({ aptitude: {}, technical: {}, coding: "" });
    const [flaggedQuestions, setFlaggedQuestions] = useState([]);
    const [timeLeft, setTimeLeft] = useState(1800); // 30 mins
    const [submitting, setSubmitting] = useState(false);
    const [quizStarted, setQuizStarted] = useState(false);
    const [isDisqualified, setIsDisqualified] = useState(false);
    const [violationReason, setViolationReason] = useState("");
    const strictViolationRef = useRef(false);

    const sections = [
        { name: "Aptitude", icon: IconMathFunction, key: "aptitude", color: "cyan" },
        { name: "Technical", icon: IconBrain, key: "technical", color: "purple" },
        { name: "Coding", icon: IconCode, key: "coding", color: "blue" }
    ];

    useEffect(() => {
        // Load assessment data
        const storedData = localStorage.getItem(`assessment_${id}`);
        if (storedData) {
            const parsed = JSON.parse(storedData);
            setData(parsed);
            setAnswers(prev => ({
                ...prev,
                coding: parsed.coding?.starterCode || "// Write your solution here\nfunction solve() {\n\n}"
            }));
            setLoading(false);
        } else {
            router.push("/dashboard/job-readiness");
        }
    }, [id]);

    // Fullscreen on mount
    useEffect(() => {
        const enterFullscreen = async () => {
            try {
                if (document.documentElement.requestFullscreen) {
                    await document.documentElement.requestFullscreen();
                }
            } catch (err) {
                console.log('Fullscreen request failed:', err);
            }
        };

        if (quizStarted) {
            enterFullscreen();
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.body.style.overflow = '';
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => { });
            }
        };
    }, [quizStarted]);

    const triggerStrictViolation = (reason) => {
        if (!quizStarted || submitting || strictViolationRef.current) return;

        strictViolationRef.current = true;
        setIsDisqualified(true);
        setViolationReason(reason);
        toast.error(`Rule violation detected: ${reason}. Score will be set to 0.`);
        handleSubmit({ forceZero: true, reason });
    };

    // Monitor strict assessment rules (fullscreen, tab switch, focus loss)
    useEffect(() => {
        if (!quizStarted) return;

        const handleFullscreenChange = () => {
            if (!document.fullscreenElement) {
                triggerStrictViolation('Fullscreen mode was exited');
            }
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                triggerStrictViolation('Tab/window switching was detected');
            }
        };

        const handleWindowBlur = () => {
            triggerStrictViolation('Window focus was lost');
        };

        const handleBeforeUnload = (event) => {
            if (quizStarted && !submitting) {
                event.preventDefault();
                event.returnValue = '';
            }
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleWindowBlur);
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleWindowBlur);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [quizStarted, submitting]);

    // Timer
    useEffect(() => {
        if (quizStarted) {
            const timer = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [quizStarted]);

    const handleMcqSelect = (qId, optionIndex) => {
        const sectionKey = sections[currentSection].key;
        setAnswers(prev => ({
            ...prev,
            [sectionKey]: { ...prev[sectionKey], [qId]: optionIndex }
        }));
    };

    const toggleFlag = () => {
        const questionId = `${currentSection}-${currentQuestion}`;
        setFlaggedQuestions(prev =>
            prev.includes(questionId)
                ? prev.filter(q => q !== questionId)
                : [...prev, questionId]
        );
    };

    const calculateScore = () => {
        if (!data) return 0;
        let score = 0;
        let totalCount = 0;

        ['aptitude', 'technical'].forEach(section => {
            data[section]?.forEach(q => {
                totalCount++;
                if (answers[section][q.id] === q.answer) {
                    score++;
                }
            });
        });

        // Mock logic for coding
        totalCount += 1;
        if (answers.coding.length > 50) score += 1;

        return Math.round((score / totalCount) * 100);
    };

    const handleSubmit = async (options = {}) => {
        if (submitting) return;
        setSubmitting(true);

        const forceZero = options.forceZero || strictViolationRef.current || isDisqualified;
        const reason = options.reason || violationReason;

        try {
            const token = localStorage.getItem("backend_token");
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/job-readiness/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    sessionId: id,
                    answers: answers,
                    disqualified: forceZero,
                    violationReason: reason,
                })
            });

            if (response.ok) {
                const resData = await response.json();
                if (resData.success) {
                    const report = {
                        sessionId: id,
                        score: forceZero ? 0 : resData.data.score,
                        feedback: forceZero
                            ? `Score set to 0 due to exam rule violation. ${reason || ''}`.trim()
                            : resData.data.feedback,
                        disqualified: forceZero,
                        violationReason: reason || null,
                        timestamp: new Date().toISOString(),
                    };
                    localStorage.setItem(`assessment_result_${id}`, JSON.stringify(report));
                    await new Promise(r => setTimeout(r, 1000));
                    router.push(`/dashboard/job-readiness/result/${id}`);
                    return;
                }
            }
            throw new Error("Failed to analyze results");
        } catch (err) {
            console.error("Submit failed:", err);
            // Fallback for demo if API fails
            const finalScore = forceZero ? 0 : calculateScore();
            const report = {
                sessionId: id,
                score: finalScore,
                answers: answers,
                feedback: forceZero ? `Score set to 0 due to exam rule violation. ${reason || ''}`.trim() : undefined,
                disqualified: forceZero,
                violationReason: reason || null,
                timestamp: new Date().toISOString(),
            };
            localStorage.setItem(`assessment_result_${id}`, JSON.stringify(report));
            router.push(`/dashboard/job-readiness/result/${id}`);
        }
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const getCurrentSectionData = () => {
        if (!data) return [];
        const key = sections[currentSection].key;
        if (key === 'coding') return [data.coding];
        return data[key] || [];
    };

    const nextQuestion = () => {
        const sectionData = getCurrentSectionData();
        if (currentQuestion < sectionData.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else if (currentSection < sections.length - 1) {
            setCurrentSection(currentSection + 1);
            setCurrentQuestion(0);
        }
    };

    const prevQuestion = () => {
        if (currentQuestion > 0) {
            setCurrentQuestion(currentQuestion - 1);
        } else if (currentSection > 0) {
            setCurrentSection(currentSection - 1);
            const prevSectionData = data[sections[currentSection - 1].key] || [data.coding];
            setCurrentQuestion(prevSectionData.length - 1);
        }
    };

    if (loading || !data) {
        return (
            <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center">
                <IconLoader2 className="animate-spin text-cyan-400" size={48} />
            </div>
        );
    }

    const sectionData = getCurrentSectionData();
    const currentQ = sectionData[currentQuestion];
    const sectionKey = sections[currentSection].key;
    const isCodingSection = sectionKey === 'coding';

    // Stats for sidebar
    const totalMCQs = (data.aptitude?.length || 0) + (data.technical?.length || 0);
    const totalQuestions = totalMCQs + 1; // +1 coding
    const answeredCount = Object.keys(answers.aptitude).length + Object.keys(answers.technical).length + (answers.coding.length > 20 ? 1 : 0);
    const remainingCount = totalQuestions - answeredCount;
    const flaggedCount = flaggedQuestions.length;
    const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

    if (!quizStarted) {
        return (
            <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center p-8">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-[#121214] border border-neutral-800 rounded-[2.5rem] p-12 max-w-2xl text-center shadow-2xl"
                >
                    <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-12 shadow-lg shadow-cyan-500/20">
                        <IconRocket size={40} className="text-white -rotate-12" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-4">Job Readiness Assessment</h1>
                    <p className="text-neutral-400 mb-8 leading-relaxed">
                        This assessment will evaluate your skills for the <span className="text-cyan-400 font-bold">Target Role</span>.
                        It includes Aptitude, Technical, and Hands-on Coding.
                        <br />
                        <span className="text-neutral-500 text-sm mt-4 block italic">Immersive Mode: The test will run in fullscreen. Avoid switching tabs.</span>
                    </p>

                    <div className="grid grid-cols-3 gap-4 mb-10">
                        {sections.map((sec, i) => (
                            <div key={i} className="bg-[#1a1a1c] p-5 rounded-2xl border border-neutral-800/50 hover:border-cyan-500/30 transition-all">
                                <sec.icon className={`text-${sec.color}-400 mx-auto mb-3`} size={28} />
                                <p className="text-sm text-white font-semibold mb-1">{sec.name}</p>
                                <p className="text-[0.7rem] text-neutral-500 uppercase tracking-wider">
                                    {sec.key === 'coding' ? '1 Challenge' : `${data[sec.key]?.length || 0} MCQs`}
                                </p>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={() => setQuizStarted(true)}
                        className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-5 rounded-2xl font-bold text-lg hover:shadow-xl hover:shadow-cyan-500/20 transition-all active:scale-[0.98]"
                    >
                        Start Assessment
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-[#0a0a0c] text-neutral-200 flex flex-col font-sans selection:bg-cyan-500/30">
            {/* Immersive Header */}
            <header className="h-[72px] bg-[#121214] border-b border-white/[0.05] px-8 flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                    <div className="text-white font-bold text-xl tracking-tight flex items-center gap-2">
                        <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center">
                            <IconBrain size={20} className="text-neutral-900" />
                        </div>
                        <span>{sections[currentSection].name} Assessment</span>
                        <span className="bg-cyan-500/10 text-cyan-500 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-widest ml-2 border border-cyan-500/20">PRO</span>
                    </div>
                    <div className="h-4 w-[1px] bg-white/10 mx-2" />
                    <div className="text-neutral-400 text-xs font-medium">
                        Question {currentQuestion + 1} of {sectionData.length} • {answeredCount} answered
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-mono font-bold text-lg border ${timeLeft < 300 ? 'bg-red-500/10 border-red-500/30 text-red-500' : 'bg-[#1a1a1c] border-white/5 text-cyan-400 shadow-inner shadow-black/50'}`}>
                        <IconClock size={20} className={timeLeft < 300 ? 'animate-pulse' : ''} />
                        {formatTime(timeLeft)}
                    </div>
                    {isDisqualified && (
                        <div className="px-3 py-2 rounded-xl border border-red-500/40 bg-red-500/10 text-red-400 text-xs font-bold uppercase tracking-wider">
                            Disqualified
                        </div>
                    )}
                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="bg-[#00e5ff] hover:bg-[#00c8e0] text-[#0a0a0c] px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-cyan-500/20 flex items-center gap-2 disabled:opacity-50"
                    >
                        {submitting ? <IconLoader2 className="animate-spin" size={20} /> : <IconCircleCheck size={20} />}
                        <span>Submit Quiz</span>
                    </button>
                </div>
            </header>

            {/* Main Layout */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar - Question Navigator & Section Switcher */}
                <aside className="w-[340px] bg-[#121214]/50 border-r border-white/[0.05] flex flex-col p-6 overflow-y-auto custom-scrollbar">
                    {/* Section Navigation Cards */}
                    <div className="mb-10">
                        <div className="flex items-center gap-2 mb-4">
                            <IconListCheck size={20} className="text-cyan-400" />
                            <h3 className="font-bold text-white text-lg tracking-tight">Assessment Sections</h3>
                        </div>
                        <div className="space-y-3">
                            {sections.map((sec, i) => {
                                const isActive = currentSection === i;
                                const isCompleted = i < currentSection;
                                const sKey = sec.key;
                                const qCount = sKey === 'coding' ? 1 : (data[sKey]?.length || 0);
                                const doneCount = sKey === 'coding'
                                    ? (answers.coding.length > 50 ? 1 : 0)
                                    : Object.keys(answers[sKey]).length;

                                return (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            setCurrentSection(i);
                                            setCurrentQuestion(0);
                                        }}
                                        className={`w-full p-4 rounded-2xl border transition-all text-left flex items-center justify-between group ${isActive
                                            ? `bg-${sec.color}-500/10 border-${sec.color}-500 shadow-lg shadow-${sec.color}-500/10`
                                            : isCompleted
                                                ? 'bg-neutral-900/50 border-green-500/30'
                                                : 'bg-neutral-900/30 border-white/5 hover:border-white/20'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-xl bg-${sec.color}-500/10 text-${sec.color}-400 group-hover:scale-110 transition-transform`}>
                                                <sec.icon size={20} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-white tracking-tight">{sec.name}</p>
                                                <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-widest">{doneCount}/{qCount} Done</p>
                                            </div>
                                        </div>
                                        {isCompleted && <IconCircleCheck size={18} className="text-green-500 shadow-[0_0_8px_rgba(34,197,94,0.3)]" />}
                                        {isActive && <div className={`w-1.5 h-1.5 rounded-full bg-${sec.color}-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.5)]`} />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="h-[1px] bg-white/5 mb-8 w-full" />

                    <div className="mb-8">
                        <div className="flex items-center gap-2 mb-4">
                            <IconRocket size={20} className="text-cyan-400" />
                            <h3 className="font-bold text-white text-lg tracking-tight">Question Navigator</h3>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold text-neutral-500 mb-1 uppercase tracking-widest">
                                <span>Progress</span>
                                <span>{progressPercent}%</span>
                            </div>
                            <div className="h-2 bg-neutral-800 rounded-full overflow-hidden shadow-inner border border-white/5">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progressPercent}%` }}
                                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_15px_rgba(34,211,238,0.5)]"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mb-8">
                        <div className="grid grid-cols-5 gap-2.5">
                            {sectionData.map((q, i) => {
                                const isCurrent = currentQuestion === i;
                                const isAnswered = answers[sectionKey][q.id] !== undefined;
                                const isFlagged = flaggedQuestions.includes(`${currentSection}-${i}`);

                                return (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentQuestion(i)}
                                        className={`aspect-square rounded-xl text-sm font-bold transition-all border flex items-center justify-center relative ${isCurrent
                                            ? 'bg-cyan-400 border-cyan-400 text-neutral-900 shadow-lg shadow-cyan-500/30'
                                            : isAnswered
                                                ? 'bg-[#1a1a1c] border-green-500/40 text-green-400'
                                                : i < currentQuestion
                                                    ? 'bg-[#1a1a1c] border-white/10 text-neutral-400'
                                                    : 'bg-[#1a1a1c] border-white/5 text-neutral-600 hover:border-white/20'
                                            }`}
                                    >
                                        {i + 1}
                                        {isFlagged && (
                                            <div className="absolute -top-1 -right-1">
                                                <IconFlag size={12} className="text-yellow-400 fill-yellow-400" />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Stats Summary Panel */}
                    <div className="space-y-2.5 mb-8">
                        <div className="flex items-center justify-between p-4 bg-[#1a1a1c] rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                                <span className="text-sm font-medium text-neutral-400">Answered</span>
                            </div>
                            <span className="font-bold text-white text-lg">{answeredCount}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-[#1a1a1c] rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-yellow-500/40 border border-yellow-500/60" />
                                <span className="text-sm font-medium text-neutral-400">Remaining</span>
                            </div>
                            <span className="font-bold text-white text-lg">{remainingCount}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-[#1a1a1c] rounded-2xl border border-white/5">
                            <div className="flex items-center gap-3">
                                <IconFlag size={16} className="text-orange-500" />
                                <span className="text-sm font-medium text-neutral-400">Flagged</span>
                            </div>
                            <span className="font-bold text-white text-lg">{flaggedCount}</span>
                        </div>
                    </div>

                    {/* Warning Box */}
                    <div className="mt-auto p-4 bg-orange-500/5 border border-orange-500/20 rounded-2xl flex items-start gap-3">
                        <IconAlertCircle className="text-orange-400 mt-0.5" size={20} />
                        <p className="text-[0.7rem] text-orange-200/60 leading-relaxed font-medium">
                            You have {remainingCount} questions left. Please review all your answers before the time runs out.
                        </p>
                    </div>

                    <button
                        onClick={handleSubmit}
                        className="mt-6 w-full py-4 rounded-[1.2rem] bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-bold hover:bg-cyan-500 hover:text-neutral-900 transition-all shadow-lg text-sm"
                    >
                        Submit Quiz
                    </button>
                </aside>

                {/* Content Area */}
                <main className="flex-1 flex flex-col bg-[#0d0d0f] relative overflow-hidden">
                    {/* Subtle decoration */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />

                    <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                        <div className="max-w-[850px] mx-auto">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={`${currentSection}-${currentQuestion}`}
                                    initial={{ opacity: 0, scale: 0.98, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.98, y: -10 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {isCodingSection ? (
                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <div className="bg-blue-500/10 text-blue-400 px-4 py-1.5 rounded-full text-[0.7rem] font-bold uppercase tracking-widest border border-blue-500/20">
                                                    Hands-on Challenge
                                                </div>
                                            </div>
                                            <h2 className="text-3xl font-bold leading-tight text-white mb-4">{currentQ.title}</h2>
                                            <div className="prose prose-invert max-w-none mb-8">
                                                <p className="text-neutral-400 text-lg leading-relaxed">{currentQ.description}</p>
                                            </div>

                                            <div className="rounded-3xl border border-white/5 overflow-hidden shadow-2xl bg-[#1e1e20] h-[550px]">
                                                <div className="bg-[#121214] px-6 py-3 border-b border-white/5 flex items-center justify-between">
                                                    <span className="text-[10px] text-neutral-500 font-mono flex items-center gap-2 uppercase tracking-[0.2em]">
                                                        <IconCode size={14} /> main.js
                                                    </span>
                                                    <div className="flex gap-1.5">
                                                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/20" />
                                                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20" />
                                                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/20" />
                                                    </div>
                                                </div>
                                                <Editor
                                                    height="calc(550px - 44px)"
                                                    defaultLanguage="javascript"
                                                    theme="vs-dark"
                                                    value={answers.coding}
                                                    onChange={(val) => setAnswers(prev => ({ ...prev, coding: val }))}
                                                    options={{
                                                        minimap: { enabled: false },
                                                        fontSize: 15,
                                                        fontFamily: "'JetBrains Mono', monospace",
                                                        padding: { top: 20 },
                                                        lineNumbers: 'on',
                                                        renderLineHighlight: 'all',
                                                        cursorSmoothCaretAnimation: 'on',
                                                        smoothScrolling: true
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-10">
                                            <div className="flex items-center justify-between">
                                                <div className={`bg-${sections[currentSection].color}-500/10 text-${sections[currentSection].color}-400 px-4 py-1.5 rounded-full text-[0.7rem] font-bold uppercase tracking-widest border border-${sections[currentSection].color}-500/20`}>
                                                    Question {currentQuestion + 1} of {sectionData.length}
                                                </div>
                                                <button
                                                    onClick={toggleFlag}
                                                    className={`p-3 rounded-2xl transition-all border ${flaggedQuestions.includes(`${currentSection}-${currentQuestion}`)
                                                        ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                                                        : 'bg-[#1a1a1c] text-neutral-500 border-white/5 hover:border-white/20'
                                                        }`}
                                                >
                                                    <IconFlag size={20} className={flaggedQuestions.includes(`${currentSection}-${currentQuestion}`) ? 'fill-orange-400' : ''} />
                                                </button>
                                            </div>

                                            <h3 className="text-3xl font-bold leading-snug text-white/90">
                                                {currentQ.question}
                                            </h3>

                                            <div className="grid gap-4">
                                                {currentQ.options?.map((opt, idx) => {
                                                    const letters = ["A", "B", "C", "D"];
                                                    const isSelected = answers[sectionKey][currentQ.id] === idx;

                                                    return (
                                                        <button
                                                            key={idx}
                                                            onClick={() => handleMcqSelect(currentQ.id, idx)}
                                                            className={`group w-full text-left p-2 rounded-[1.8rem] border-[1.5px] transition-all flex items-center gap-4 ${isSelected
                                                                ? `bg-${sections[currentSection].color}-500/10 border-${sections[currentSection].color}-500 text-white shadow-lg shadow-${sections[currentSection].color}-500/10`
                                                                : 'bg-[#121214] border-white/5 text-neutral-400 hover:border-white/20 hover:bg-[#1a1a1c]'
                                                                }`}
                                                        >
                                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${isSelected
                                                                ? `bg-${sections[currentSection].color}-500 text-neutral-900 border-${sections[currentSection].color}-500`
                                                                : 'bg-[#1a1a1c] text-neutral-500 border border-white/5 group-hover:border-white/10'
                                                                }`}>
                                                                {letters[idx]}
                                                            </div>
                                                            <span className="flex-1 font-medium">{opt}</span>
                                                            {isSelected && (
                                                                <div className="pr-6">
                                                                    <IconCircleCheck size={28} className={`text-${sections[currentSection].color}-500`} />
                                                                </div>
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Persistent Footer Controls */}
                    <footer className="h-[90px] bg-[#121214] border-t border-white/[0.05] px-12 flex items-center justify-between">
                        <button
                            onClick={prevQuestion}
                            disabled={currentSection === 0 && currentQuestion === 0}
                            className="group flex items-center gap-3 px-8 py-3 bg-[#1a1a1c] hover:bg-[#222224] rounded-2xl border border-white/5 text-neutral-200 font-bold disabled:opacity-30 transition-all"
                        >
                            <IconArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                            <span>Previous</span>
                        </button>

                        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 bg-[#1a1a1c] border border-white/5 rounded-full">
                            {sections.map((sec, i) => (
                                <div
                                    key={i}
                                    className={`w-2.5 h-2.5 rounded-full transition-all duration-500 ${currentSection === i ? `bg-${sec.color}-400 scale-125 shadow-[0_0_8px_rgba(34,211,238,0.5)]` : 'bg-white/10'}`}
                                />
                            ))}
                        </div>

                        {(currentSection === sections.length - 1 && (isCodingSection || currentQuestion === sectionData.length - 1)) ? (
                            <button
                                onClick={handleSubmit}
                                className="flex items-center gap-3 px-10 py-3.5 bg-gradient-to-r from-[#00e5ff] to-[#00b8ff] text-[#0a0a0c] rounded-2xl font-black transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-cyan-500/30 active:scale-[0.98]"
                            >
                                <span>FINISH NOW</span>
                                <IconCheck size={22} />
                            </button>
                        ) : (
                            <button
                                onClick={nextQuestion}
                                className="group flex items-center gap-3 px-10 py-3.5 bg-[#00e5ff] text-[#0a0a0c] rounded-2xl font-bold transition-all shadow-lg shadow-cyan-500/10 hover:shadow-cyan-500/20 active:scale-[0.98]"
                            >
                                <span>Next Question</span>
                                <IconArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        )}
                    </footer>
                </main>
            </div>

            <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>

            {/* AI Analysis Overlay */}
            <AnimatePresence>
                {submitting && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-[#0a0a0c]/90 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center"
                    >
                        <div className="relative">
                            <div className="w-24 h-24 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
                            <IconRocket className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-400" size={32} />
                        </div>
                        <motion.h2
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="mt-8 text-2xl font-bold text-white"
                        >
                            AI Analysis in Progress...
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="mt-2 text-neutral-400 max-w-md"
                        >
                            Our AI is evaluating your technical skills, code quality, and problem-solving approach to generate your readiness report.
                        </motion.p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
