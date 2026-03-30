"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconChevronLeft,
    IconTrophy,
    IconRocket,
    IconLoader2,
    IconCode,
    IconBrain,
    IconFileText,
    IconBulb,
    IconTrash
} from '@tabler/icons-react';

export default function CompetitionViewPage() {
    const params = useParams();
    const router = useRouter();
    const compId = params.compId;

    const [competition, setCompetition] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSectionIdx, setActiveSectionIdx] = useState(0);

    useEffect(() => {
        const fetchCompetition = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${compId}`);
                const data = await res.json();
                if (data.success) {
                    setCompetition(data.data);
                }
            } catch (error) {
                console.error("Failed to fetch competition", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCompetition();
    }, [compId]);

    const publishCompetition = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${compId}/publish`, {
                method: 'PATCH'
            });
            const data = await res.json();
            if (data.success) {
                alert("Competition published successfully!");
                router.push('/competitions');
            }
        } catch (error) {
            console.error("Error publishing competition", error);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <IconLoader2 className="animate-spin text-violet-500" size={40} />
        </div>
    );

    if (!competition) return <div className="text-center py-20 text-gray-400">Competition not found</div>;

    const activeSection = competition.sections[activeSectionIdx];
    const questions = activeSection?.questions || [];

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-neutral-900 p-8 rounded-[32px] border border-neutral-800 shadow-2xl">
                <div className="flex items-center gap-5">
                    <div className="p-4 bg-violet-500/10 rounded-2xl border border-violet-500/20">
                        <IconTrophy size={32} className="text-violet-500" />
                    </div>
                    <div>
                        <button
                            onClick={() => router.back()}
                            className="flex items-center text-gray-500 hover:text-white transition-colors text-sm mb-1"
                        >
                            <IconChevronLeft size={14} className="mr-1" /> Back to Manage
                        </button>
                        <h1 className="text-2xl font-bold text-white uppercase tracking-tight">{competition.title}</h1>
                        <p className="text-xs text-gray-500 mt-1 uppercase font-black tracking-widest">Preview Mode • {competition.type}</p>
                    </div>
                </div>

                <button
                    onClick={publishCompetition}
                    className="flex items-center gap-2 px-10 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-black hover:from-emerald-400 hover:to-teal-500 transition-all shadow-xl shadow-emerald-500/20 uppercase tracking-tight"
                >
                    <IconRocket size={20} />
                    <span>Push To Production</span>
                </button>
            </div>

            {/* Section Tabs */}
            <div className="flex flex-wrap gap-2 bg-neutral-900 p-2 rounded-2xl border border-neutral-800">
                {competition.sections.map((section, idx) => (
                    <button
                        key={idx}
                        onClick={() => setActiveSectionIdx(idx)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all text-sm uppercase tracking-wider ${activeSectionIdx === idx
                                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                                : 'text-gray-500 hover:bg-neutral-800 hover:text-gray-300'
                            }`}
                    >
                        {section.type === 'Coding' ? <IconCode size={18} /> : <IconBrain size={18} />}
                        {section.type}
                    </button>
                ))}
            </div>

            {/* Questions View */}
            <div className="space-y-6">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeSectionIdx}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                    >
                        {questions.length === 0 ? (
                            <div className="bg-neutral-900 border border-neutral-800 p-20 rounded-[32px] text-center">
                                <IconFileText size={48} className="mx-auto text-gray-700 mb-4" />
                                <h3 className="text-xl font-bold text-gray-500">No content generated for this section yet</h3>
                                <p className="text-gray-600 mt-2">Go back to the manage page to generate AI content.</p>
                            </div>
                        ) : (
                            questions.map((q, qIdx) => (
                                <div key={qIdx} className="bg-neutral-900 border border-neutral-800 p-8 rounded-[32px] relative group hover:border-violet-500/30 transition-all">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-3">
                                            <span className="w-10 h-10 rounded-xl bg-violet-600/10 text-violet-500 flex items-center justify-center font-black border border-violet-500/20">
                                                {qIdx + 1}
                                            </span>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-gray-500 uppercase tracking-widest">Question</span>
                                                <span className="text-xs text-violet-400 font-bold uppercase tracking-widest">{activeSection.difficulty}</span>
                                            </div>
                                        </div>
                                        <button className="text-gray-600 hover:text-red-400 transition-colors">
                                            <IconTrash size={20} />
                                        </button>
                                    </div>

                                    <div className="space-y-6">
                                        <h4 className="text-xl font-medium text-white leading-relaxed">
                                            {activeSection.type === 'Coding' && activeSection.codingSubType === 'problems' ? q.title : q.question}
                                        </h4>

                                        {activeSection.type === 'Coding' && activeSection.codingSubType === 'problems' ? (
                                            <div className="space-y-4">
                                                <div className="bg-black/50 p-6 rounded-2xl border border-neutral-800 font-mono text-sm text-gray-400">
                                                    <p className="mb-4">{q.description}</p>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <span className="text-violet-400 text-xs font-bold uppercase tracking-wider">Example Input</span>
                                                            <pre className="bg-neutral-900 p-3 rounded-lg border border-neutral-800 text-white">{q.sampleInput}</pre>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <span className="text-violet-400 text-xs font-bold uppercase tracking-wider">Example Output</span>
                                                            <pre className="bg-neutral-900 p-3 rounded-lg border border-neutral-800 text-white">{q.sampleOutput}</pre>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {q.options?.map((opt, oIdx) => (
                                                    <div
                                                        key={oIdx}
                                                        className={`p-5 rounded-2xl border transition-all ${opt === q.correctAnswer
                                                                ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-400'
                                                                : 'bg-black/20 border-neutral-800 text-gray-500'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${opt === q.correctAnswer ? 'bg-emerald-500 text-white' : 'bg-neutral-800'
                                                                }`}>
                                                                {String.fromCharCode(65 + oIdx)}
                                                            </div>
                                                            {opt}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {q.explanation && (
                                            <div className="mt-6 flex gap-3 bg-violet-500/5 p-5 rounded-2xl border border-violet-500/20">
                                                <IconBulb className="text-violet-400 shrink-0" size={20} />
                                                <div>
                                                    <span className="text-xs font-black text-violet-400 uppercase tracking-widest mb-1 block">Solution Context</span>
                                                    <p className="text-sm text-gray-400 leading-relaxed italic">{q.explanation}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
