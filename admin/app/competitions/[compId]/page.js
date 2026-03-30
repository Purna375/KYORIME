"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconChevronLeft,
    IconTrophy,
    IconSparkles,
    IconCheck,
    IconLoader2,
    IconEye,
    IconCircleCheck,
    IconQuestionMark,
    IconBrain,
    IconRocket,
    IconUsers,
    IconMessageCircle,
    IconMedal
} from '@tabler/icons-react';

export default function CompetitionManagePage() {
    const params = useParams();
    const router = useRouter();
    const compId = params.compId;

    const [competition, setCompetition] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generatingSection, setGeneratingSection] = useState(null);
    const [activeTab, setActiveTab] = useState('pipeline');
    const [participants, setParticipants] = useState([]);
    const [loadingParticipants, setLoadingParticipants] = useState(false);

    useEffect(() => {
        fetchCompetition();
    }, [compId]);

    useEffect(() => {
        if (activeTab === 'monitoring') {
            fetchParticipants();
        }
    }, [activeTab]);

    const fetchParticipants = async () => {
        setLoadingParticipants(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/competitions/${compId}/participants`);
            const data = await res.json();
            if (data.success) {
                setParticipants(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch participants", error);
        } finally {
            setLoadingParticipants(false);
        }
    };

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

    const generateQuestions = async (sectionId) => {
        setGeneratingSection(sectionId);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${compId}/sections/${sectionId}/generate`, {
                method: 'POST'
            });
            const data = await res.json();
            if (data.success) {
                // Refresh competition data to update status
                await fetchCompetition();
            } else {
                alert("Generation failed: " + data.message);
            }
        } catch (error) {
            console.error("Error generating questions", error);
            alert("Error connecting to server");
        } finally {
            setGeneratingSection(null);
        }
    };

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

    if (!competition) return (
        <div className="text-center py-20">
            <h2 className="text-2xl text-gray-400">Competition not found</h2>
            <button onClick={() => router.push('/competitions')} className="mt-4 text-violet-400 hover:underline">
                Back to Competitions
            </button>
        </div>
    );

    const allGenerated = competition.sections.every(sec => sec.isGenerated);

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => router.push('/competitions')}
                        className="flex items-center text-gray-400 hover:text-white mb-4 transition-colors"
                    >
                        <IconChevronLeft size={18} className="mr-1" /> Back to Competitions
                    </button>
                    <div className="flex items-center gap-3">
                        <IconTrophy size={32} className="text-violet-500" />
                        <h1 className="text-3xl font-bold text-white">{competition.title}</h1>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-gray-400 text-sm">
                        <span>{competition.type} Competition</span>
                        <span>•</span>
                        <span>{new Date(competition.startDate).toLocaleDateString()} - {new Date(competition.endDate).toLocaleDateString()}</span>
                    </div>
                </div>

                <div className="flex gap-4 flex-wrap">
                    <button
                        onClick={() => router.push(`/competitions/${compId}/registrations`)}
                        className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-xl font-bold hover:bg-cyan-500 transition-all shadow-lg shadow-cyan-500/20"
                    >
                        <IconUsers size={18} />
                        <span>Registrations</span>
                    </button>
                    <button
                        onClick={() => router.push(`/competitions/${compId}/announcements`)}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-500 transition-all shadow-lg shadow-purple-500/20"
                    >
                        <IconMessageCircle size={18} />
                        <span>Announcements</span>
                    </button>
                    <button
                        onClick={() => router.push(`/competitions/${compId}/results`)}
                        className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-xl font-bold hover:bg-yellow-500 transition-all shadow-lg shadow-yellow-500/20"
                    >
                        <IconMedal size={18} />
                        <span>Submit Results</span>
                    </button>
                    {allGenerated && (
                        <>
                            <button
                                onClick={() => router.push(`/competitions/${compId}/view`)}
                                className="flex items-center gap-2 px-6 py-3 bg-neutral-800 text-white rounded-xl font-bold hover:bg-neutral-700 transition-all border border-neutral-700 shadow-xl"
                            >
                                <IconEye size={20} />
                                <span>Preview Content</span>
                            </button>
                            <button
                                onClick={publishCompetition}
                                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl font-black hover:from-violet-500 hover:to-indigo-500 transition-all shadow-lg shadow-violet-500/20"
                            >
                                <IconRocket size={20} />
                                <span>Publish Live</span>
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-1 bg-neutral-900 p-1 rounded-xl border border-neutral-800 w-fit">
                <button
                    onClick={() => setActiveTab('pipeline')}
                    className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'pipeline' ? 'bg-violet-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    Generation Pipeline
                </button>
                <button
                    onClick={() => setActiveTab('monitoring')}
                    className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'monitoring' ? 'bg-violet-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    Participation & Results
                </button>
            </div>

            {activeTab === 'pipeline' ? (
                <div className="grid grid-cols-1 gap-6">
                    <h2 className="text-xl font-bold text-gray-300 flex items-center gap-2">
                        <IconBrain size={22} className="text-violet-400" />
                        AI Generation Pipeline
                    </h2>

                    {competition.sections.map((section, idx) => (
                        <motion.div
                            key={section._id || section.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className={`bg-neutral-900 border ${section.isGenerated ? 'border-violet-500/30 bg-violet-500/5' : 'border-neutral-800'} p-6 rounded-2xl flex items-center justify-between transition-all`}
                        >
                            <div className="flex items-center gap-6">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${section.isGenerated ? 'bg-violet-500 text-white' : 'bg-neutral-800 text-gray-500'}`}>
                                    {section.isGenerated ? <IconCircleCheck size={24} /> : <IconQuestionMark size={24} />}
                                </div>
                                <div>
                                    <h3 className="text-white font-bold text-lg mb-1">{section.type}</h3>
                                    <div className="flex items-center gap-3 text-sm text-gray-500">
                                        <span className="bg-neutral-800 px-2 py-0.5 rounded text-xs uppercase tracking-wider font-bold text-gray-400 border border-neutral-700">{section.difficulty}</span>
                                        <span>•</span>
                                        <span>{section.count} {section.type === 'Coding' && section.codingSubType === 'problems' ? 'Problems' : 'Questions'}</span>
                                        {section.type === 'Coding' && (
                                            <>
                                                <span>•</span>
                                                <span className="text-blue-400 font-medium">Mode: {section.codingSubType}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                {section.isGenerated ? (
                                    <div className="flex items-center gap-2 text-violet-400 font-bold bg-violet-500/10 px-4 py-2 rounded-lg border border-violet-500/20">
                                        <IconCheck size={20} />
                                        <span>Content Generated</span>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => generateQuestions(section._id || section.id)}
                                        disabled={generatingSection !== null}
                                        className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-xl font-bold hover:bg-gray-200 disabled:opacity-50 transition-all shadow-lg"
                                    >
                                        {generatingSection === (section._id || section.id) ? (
                                            <>
                                                <IconLoader2 size={20} className="animate-spin" />
                                                <span>AI Thinking...</span>
                                            </>
                                        ) : (
                                            <>
                                                <IconSparkles size={20} />
                                                <span>Generate {section.type}</span>
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="flex justify-between items-center">
                        <h2 className="text-xl font-bold text-gray-300 flex items-center gap-2">
                            <IconCircleCheck size={22} className="text-green-400" />
                            Participants & Submissions
                        </h2>
                        <button
                            onClick={fetchParticipants}
                            className="text-xs text-violet-400 hover:underline"
                        >
                            Refresh Data
                        </button>
                    </div>

                    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-neutral-950 text-gray-500 text-xs uppercase tracking-widest font-black">
                                <tr>
                                    <th className="px-6 py-4">Student</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Score</th>
                                    <th className="px-6 py-4 text-right">Time Taken</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800">
                                {loadingParticipants ? (
                                    <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500">Fetching live data...</td></tr>
                                ) : participants.length === 0 ? (
                                    <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-500">No submissions yet for this competition.</td></tr>
                                ) : (
                                    participants.map((p) => (
                                        <tr key={p.id} className="hover:bg-neutral-800/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="text-white font-bold">{p.user_profiles?.full_name || 'Anonymous'}</p>
                                                <p className="text-xs text-gray-500">{p.user_profiles?.email}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 bg-green-500/10 text-green-400 rounded text-[10px] font-black uppercase">
                                                    {p.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-white font-mono">{p.total_score}</span>
                                            </td>
                                            <td className="px-6 py-4 text-right text-gray-400 text-sm">
                                                {Math.floor(p.time_taken / 60)}m {p.time_taken % 60}s
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Info Box */}
            <div className="bg-blue-500/5 border border-blue-500/20 p-6 rounded-2xl flex items-start gap-4">
                <IconSparkles className="text-blue-400 mt-1" size={24} />
                <div>
                    <h4 className="text-blue-400 font-bold mb-1">AI-Powered Question Engine</h4>
                    <p className="text-sm text-gray-400 leading-relaxed">
                        Each section is processed through our specialized AI models for {competition.type} contexts.
                        Aptitude questions use psychometric patterns, while Coding problems incorporate industry-standard test cases and boilerplate.
                    </p>
                </div>
            </div>
        </div>
    );
}
