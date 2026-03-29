"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    IconClock,
    IconChevronLeft,
    IconChevronRight,
    IconSend,
    IconCircleCheck,
    IconCircle,
    IconCode,
    IconHelpCircle,
    IconLayoutGrid,
    IconX,
    IconAlertTriangle,
} from "@tabler/icons-react";
import useApi from "@/utils/api";
import CodeEditor from "@/components/CodingPractice/CodeEditor";
import { toast } from 'react-toastify';

const AssessmentPage = () => {
    const { compId } = useParams();
    const router = useRouter();
    const { competitionApi } = useApi();

    const [loading, setLoading] = useState(true);
    const [competition, setCompetition] = useState(null);
    const [sections, setSections] = useState([]);
    const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState({}); // { questionId: answer }
    const [timeLeft, setTimeLeft] = useState(0);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [showSubmitModal, setShowSubmitModal] = useState(false);
    const [assessmentStatus, setAssessmentStatus] = useState("pre-start"); // pre-start, active, submitted, timeout
    const [submitting, setSubmitting] = useState(false);
    const [isDisqualified, setIsDisqualified] = useState(false);
    const [violationReason, setViolationReason] = useState("");
    const strictViolationRef = useRef(false);

    // Fetch competition data
    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await competitionApi.getCompetitionById(compId);
                if (result.success) {
                    setCompetition(result.data);
                    setSections(result.data.sections || []);

                    // Initialize timer (convert minutes to seconds)
                    const totalDuration = result.data.sections?.reduce((acc, sec) => acc + (sec.duration || 30), 0) || 60;
                    setTimeLeft(totalDuration * 60);
                } else {
                    console.error("Failed to fetch competition:", result.message);
                }
            } catch (err) {
                console.error("Error fetching competition:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [compId]);

    // Timer logic
    useEffect(() => {
        if (assessmentStatus !== "active") return;

        if (timeLeft <= 0) {
            handleAutoSubmit();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, assessmentStatus]);

    const handleStart = () => {
        setAssessmentStatus("active");
    };

    // Enter fullscreen and lock scroll while assessment is active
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

        if (assessmentStatus === 'active') {
            enterFullscreen();
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.body.style.overflow = '';
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => { });
            }
        };
    }, [assessmentStatus]);

    const handleAutoSubmit = () => {
        setAssessmentStatus("timeout");
        submitAssessment();
    };

    const triggerStrictViolation = (reason) => {
        if (assessmentStatus !== 'active' || submitting || strictViolationRef.current) {
            return;
        }

        strictViolationRef.current = true;
        setIsDisqualified(true);
        setViolationReason(reason);
        toast.error(`Rule violation detected: ${reason}. Score will be 0.`);
        submitAssessment({ forceZero: true, reason });
    };

    // Monitor strict assessment rules
    useEffect(() => {
        if (assessmentStatus !== 'active') return;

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
            if (assessmentStatus === 'active' && !submitting) {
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
    }, [assessmentStatus, submitting]);

    const handleAnswerSelect = (questionId, answer) => {
        setUserAnswers((prev) => ({
            ...prev,
            [questionId]: answer,
        }));
    };

    const submitAssessment = async (options = {}) => {
        if (submitting) return;

        try {
            setSubmitting(true);
            setAssessmentStatus("submitted");

            const forceZero = options.forceZero || strictViolationRef.current || isDisqualified;
            const reason = options.reason || violationReason;

            const totalTimeStored = (competition.sections?.reduce((acc, sec) => acc + (sec.duration || 30), 0) || 60) * 60;
            const timeTakenValue = totalTimeStored - timeLeft;
            const answersToSubmit = forceZero ? {} : userAnswers;

            console.log("Submitting answers:", answersToSubmit);
            const result = await competitionApi.submitCompetition(compId, answersToSubmit, timeTakenValue);

            if (result.success) {
                console.log("Submission successful:", result.data);
                if (forceZero) {
                    toast.warning(`Assessment disqualified. Score is 0. ${reason || ''}`.trim());
                }
            } else {
                throw new Error(result.message || "Submission failed");
            }

            setTimeout(() => {
                router.push("/dashboard/quizes-comp");
            }, 3000);
        } catch (err) {
            console.error("Error submitting assessment:", err);
            toast.error("Failed to submit assessment. Please try again or contact support.");
            setAssessmentStatus("active"); // Allow retry
            setSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h > 0 ? h + ":" : ""}${m.toString().padStart(2, "0")}:${s
            .toString()
            .padStart(2, "0")}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-gray-400 animate-pulse">Initializing assessment...</p>
                </div>
            </div>
        );
    }

    if (!competition) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
                <div className="text-center">
                    <IconAlertTriangle size={64} className="text-red-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-white mb-2">Competition Not Found</h1>
                    <button
                        onClick={() => router.push("/dashboard/quizes-comp")}
                        className="text-cyan-400 hover:underline"
                    >
                        Go back to competitions
                    </button>
                </div>
            </div>
        );
    }

    const currentSection = sections[currentSectionIndex];
    const currentQuestions = currentSection?.questions || [];
    const currentQuestion = currentQuestions[currentQuestionIndex];

    // Instructions Page before starting
    if (assessmentStatus === "pre-start") {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white p-8 flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-2xl w-full bg-neutral-900/50 border border-neutral-800 rounded-2xl p-8 backdrop-blur-xl"
                >
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-cyan-500/20 rounded-xl">
                            <IconLayoutGrid className="text-cyan-400" size={32} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold">{competition.title}</h1>
                            <p className="text-gray-400">{competition.type} • {sections.length} Sections</p>
                        </div>
                    </div>

                    <div className="space-y-6 mb-8">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-neutral-800/50 rounded-xl border border-neutral-700">
                                <p className="text-xs text-gray-500 uppercase font-bold mb-1">Total Duration</p>
                                <p className="text-xl font-mono text-cyan-400">{formatTime(timeLeft)}</p>
                            </div>
                            <div className="p-4 bg-neutral-800/50 rounded-xl border border-neutral-700">
                                <p className="text-xs text-gray-500 uppercase font-bold mb-1">Total Questions</p>
                                <p className="text-xl font-mono text-cyan-400">
                                    {sections.reduce((acc, sec) => acc + (sec.questions?.length || 0), 0)}
                                </p>
                            </div>
                        </div>

                        <div className="bg-neutral-800/30 rounded-xl p-6 border border-neutral-700/50">
                            <h3 className="font-semibold mb-3 flex items-center gap-2">
                                <IconAlertTriangle size={18} className="text-yellow-500" />
                                Instructions
                            </h3>
                            <ul className="text-gray-400 space-y-2 text-sm">
                                <li>• Ensure you have a stable internet connection.</li>
                                <li>• Once you start, the timer cannot be paused.</li>
                                <li>• You can switch between questions within a section.</li>
                                <li>• Coding problems require passing all test cases for full marks.</li>
                                <li>• Do not refresh, switch tabs, or exit fullscreen during the assessment.</li>
                                <li>• Any rule violation leads to automatic submission with score 0.</li>
                            </ul>
                        </div>
                    </div>

                    <button
                        onClick={handleStart}
                        className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-cyan-500/20 transition-all active:scale-[0.98]"
                    >
                        Start Assessment
                    </button>
                </motion.div>
            </div>
        );
    }

    // Assessment Results / Submission state
    if (assessmentStatus === "submitted" || assessmentStatus === "timeout") {
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
                <div className="text-center">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
                    >
                        <IconCircleCheck className="text-green-500" size={48} />
                    </motion.div>
                    <h1 className="text-3xl font-bold mb-2">
                        {assessmentStatus === "timeout" ? "Time's up!" : "Assessment Submitted!"}
                    </h1>
                    <p className="text-gray-400 mb-8">
                        Your responses have been recorded successfully. Redirecting you to the dashboard...
                    </p>
                    <div className="w-48 h-1 bg-neutral-800 rounded-full mx-auto overflow-hidden">
                        <motion.div
                            className="h-full bg-cyan-500"
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 3 }}
                        />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
            {/* Top Header */}
            <header className="h-16 border-b border-neutral-800 bg-neutral-900/50 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <h2 className="font-bold text-lg hidden md:block">{competition?.title}</h2>
                    <div className="h-6 w-px bg-neutral-700 hidden md:block" />
                    <div className="flex items-center gap-2 text-cyan-400 font-mono">
                        <IconClock size={18} />
                        <span className={timeLeft < 300 ? "text-red-500 animate-pulse" : ""}>
                            {formatTime(timeLeft)}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden lg:flex items-center gap-1">
                        {sections.map((sec, idx) => (
                            <button
                                key={sec.id}
                                onClick={() => {
                                    setCurrentSectionIndex(idx);
                                    setCurrentQuestionIndex(0);
                                }}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${currentSectionIndex === idx
                                    ? "bg-cyan-500 text-black"
                                    : "bg-neutral-800 text-gray-400 hover:bg-neutral-700"
                                    }`}
                            >
                                {sec.name}
                            </button>
                        ))}
                    </div>
                    {isDisqualified && (
                        <div className="px-3 py-1.5 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 text-xs font-bold uppercase tracking-wider">
                            Disqualified
                        </div>
                    )}
                    <button
                        onClick={() => setShowSubmitModal(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg hover:bg-red-500 hover:text-white transition-all text-sm font-bold"
                    >
                        <IconSend size={18} />
                        Finish
                    </button>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar - Question Grid */}
                <AnimatePresence>
                    {isSidebarOpen && (
                        <motion.aside
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: 300, opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            className="border-r border-neutral-800 bg-neutral-900/30 overflow-y-auto custom-scrollbar"
                        >
                            <div className="p-4">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wider">
                                        Questions
                                    </h3>
                                    <button
                                        onClick={() => setIsSidebarOpen(false)}
                                        className="p-1 hover:bg-neutral-800 rounded"
                                    >
                                        <IconX size={16} />
                                    </button>
                                </div>

                                <div className="space-y-6">
                                    {sections.map((sec, sIdx) => (
                                        <div key={sec.id}>
                                            <p className="text-xs font-bold text-neutral-500 mb-3">{sec.name}</p>
                                            <div className="grid grid-cols-5 gap-2">
                                                {sec.questions?.map((q, qIdx) => {
                                                    const isAnswered = userAnswers[q.id] !== undefined;
                                                    const isCurrent = currentSectionIndex === sIdx && currentQuestionIndex === qIdx;

                                                    return (
                                                        <button
                                                            key={q.id}
                                                            onClick={() => {
                                                                setCurrentSectionIndex(sIdx);
                                                                setCurrentQuestionIndex(qIdx);
                                                            }}
                                                            className={`aspect-square rounded-lg flex items-center justify-center text-sm font-bold transition-all ${isCurrent
                                                                ? "bg-cyan-500 text-black ring-4 ring-cyan-500/20"
                                                                : isAnswered
                                                                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                                                                    : "bg-neutral-800 text-gray-500 border border-neutral-700 hover:border-neutral-500"
                                                                }`}
                                                        >
                                                            {qIdx + 1}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.aside>
                    )}
                </AnimatePresence>

                {/* Main Question Area */}
                <main className="flex-1 overflow-y-auto custom-scrollbar p-6">
                    {!isSidebarOpen && (
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="mb-4 flex items-center gap-2 text-cyan-400 text-sm hover:underline"
                        >
                            <IconLayoutGrid size={18} />
                            Show Question Grid
                        </button>
                    )}

                    <div className="max-w-4xl mx-auto">
                        {/* Question Card */}
                        <div className="mb-8">
                            <div className="flex items-center gap-3 mb-6">
                                <span className="px-3 py-1 bg-neutral-800 rounded-lg border border-neutral-700 text-xs font-bold text-gray-400">
                                    Question {currentQuestionIndex + 1}
                                </span>
                                <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-lg border border-cyan-500/20 text-xs font-bold">
                                    {currentSection?.type}
                                </span>
                                <span className="text-gray-500 text-xs font-medium">
                                    {currentQuestion?.marks || 1} Marks
                                </span>
                            </div>

                            <h3 className="text-xl md:text-2xl font-semibold mb-6 leading-relaxed">
                                {currentQuestion?.question}
                            </h3>

                            {currentSection?.type === "Coding" && currentQuestion?.description && (
                                <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-6 mb-8 text-gray-300 prose prose-invert max-w-none">
                                    <div dangerouslySetInnerHTML={{ __html: currentQuestion.description }} />
                                </div>
                            )}

                            {/* MCQ Options */}
                            {(currentSection?.type !== "Coding" || currentSection?.codingSubType === "quiz") && (
                                <div className="grid grid-cols-1 gap-4">
                                    {currentQuestion?.options?.map((option, idx) => {
                                        const isSelected = userAnswers[currentQuestion.id] === idx;
                                        return (
                                            <motion.button
                                                key={idx}
                                                whileHover={{ x: 10 }}
                                                whileTap={{ scale: 0.99 }}
                                                onClick={() => handleAnswerSelect(currentQuestion.id, idx)}
                                                className={`group flex items-center p-4 rounded-xl border transition-all text-left ${isSelected
                                                    ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-[0_0_20px_-5px_rgba(6,182,212,0.2)]"
                                                    : "bg-neutral-900/50 border-neutral-800 text-gray-400 hover:border-neutral-600 hover:bg-neutral-800"
                                                    }`}
                                            >
                                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-4 font-bold text-xs transition-colors ${isSelected ? "bg-cyan-500 text-black" : "bg-neutral-800 group-hover:bg-neutral-700"
                                                    }`}>
                                                    {String.fromCharCode(65 + idx)}
                                                </div>
                                                <span className="flex-1">{option}</span>
                                                {isSelected ? (
                                                    <IconCircleCheck size={20} className="text-cyan-400" />
                                                ) : (
                                                    <IconCircle size={20} className="text-neutral-700" />
                                                )}
                                            </motion.button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Coding Editor */}
                            {currentSection?.type === "Coding" && currentSection?.codingSubType === "problems" && (
                                <div className="mt-8">
                                    <CodeEditor
                                        problem={currentQuestion}
                                        onSubmissionComplete={(res) => {
                                            handleAnswerSelect(currentQuestion.id, {
                                                code: res.code,
                                                language: res.language,
                                                status: res.status
                                            });
                                        }}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Navigation Footer Inside Main Area */}
                        <div className="flex items-center justify-between mt-12 pt-8 border-t border-neutral-800">
                            <button
                                disabled={currentQuestionIndex === 0 && currentSectionIndex === 0}
                                onClick={() => {
                                    if (currentQuestionIndex > 0) {
                                        setCurrentQuestionIndex(prev => prev - 1);
                                    } else if (currentSectionIndex > 0) {
                                        const prevSecIndex = currentSectionIndex - 1;
                                        setCurrentSectionIndex(prevSecIndex);
                                        setCurrentQuestionIndex(sections[prevSecIndex].questions.length - 1);
                                    }
                                }}
                                className="flex items-center gap-2 px-6 py-3 rounded-xl font-bold bg-neutral-900 border border-neutral-800 hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                <IconChevronLeft size={20} />
                                Previous
                            </button>

                            <div className="text-gray-500 text-sm font-medium">
                                Section {currentSectionIndex + 1} of {sections.length} • Question {currentQuestionIndex + 1} of {currentQuestions.length}
                            </div>

                            <button
                                onClick={() => {
                                    if (currentQuestionIndex < currentQuestions.length - 1) {
                                        setCurrentQuestionIndex(prev => prev + 1);
                                    } else if (currentSectionIndex < sections.length - 1) {
                                        setCurrentSectionIndex(prev => prev + 1);
                                        setCurrentQuestionIndex(0);
                                    } else {
                                        setShowSubmitModal(true);
                                    }
                                }}
                                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${currentQuestionIndex === currentQuestions.length - 1 && currentSectionIndex === sections.length - 1
                                    ? "bg-green-600 hover:bg-green-500 text-white"
                                    : "bg-cyan-500 hover:bg-cyan-400 text-black"
                                    }`}
                            >
                                {currentQuestionIndex === currentQuestions.length - 1 && currentSectionIndex === sections.length - 1
                                    ? "Review & Submit"
                                    : "Next"}
                                <IconChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                </main>
            </div>

            {/* Submit Confirmation Modal */}
            <AnimatePresence>
                {showSubmitModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                            onClick={() => setShowSubmitModal(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative bg-neutral-900 border border-neutral-800 p-8 rounded-2xl max-w-md w-full shadow-2xl"
                        >
                            <h3 className="text-2xl font-bold mb-4">Finish Assessment?</h3>
                            <p className="text-gray-400 mb-6">
                                You have answered {Object.keys(userAnswers).length} out of {sections.reduce((acc, sec) => acc + (sec.questions?.length || 0), 0)} questions.
                                Are you sure you want to submit? You won't be able to change your answers after submission.
                            </p>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setShowSubmitModal(false)}
                                    className="flex-1 py-3 bg-neutral-800 rounded-xl font-bold hover:bg-neutral-700 transition-all"
                                >
                                    Go Back
                                </button>
                                <button
                                    onClick={submitAssessment}
                                    className="flex-1 py-3 bg-red-600 rounded-xl font-bold hover:bg-red-500 transition-all text-white shadow-lg shadow-red-500/20"
                                >
                                    Yes, Submit
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #262626;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #404040;
        }
      `}</style>
        </div>
    );
};

export default AssessmentPage;
