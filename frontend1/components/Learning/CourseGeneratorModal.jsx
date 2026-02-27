import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconX,
    IconBrain,
    IconChevronRight,
    IconChevronLeft,
    IconWand,
    IconClock,
    IconListNumbers,
    IconVideo,
    IconLoader2
} from '@tabler/icons-react';
import aiLearningAPI from '@/lib/aiLearningAPI';

export default function CourseGeneratorModal({ isOpen, onClose, onGenerate }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [data, setData] = useState({
        topic: '',
        description: '',
        difficulty: 'Beginner',
        duration: '1 hour',
        video: true,
        chapters: 4
    });

    const handleGenerate = async () => {
        try {
            setLoading(true);
            setError(null);

            // Call API to generate course layout
            const response = await aiLearningAPI.createCourse({
                topic: data.topic,
                description: data.description,
                difficulty: data.difficulty,
                duration: data.duration,
                chapters: parseInt(data.chapters),
                video: data.video
            });

            // Format the response to match the expected structure
            const courseData = {
                id: response.data.id, // Actual course ID from backend
                problem_id: response.data.id, // Alias for compatibility
                title: response.data.name,
                category: response.data.category || 'AI Generated',
                difficulty: response.data.difficulty_level,
                description: response.data.description,
                time_limit: response.data.duration,
                duration: response.data.duration,
                role: response.data.topic,
                attempted: false,
                videoIncluded: response.data.video_included,
                totalChapters: response.data.number_of_chapters,
                isContentGenerated: false, // Content not yet generated - only layout created
                chapters: response.data.chapters.map(ch => ({
                    id: ch.id,
                    title: ch.chapter_name,
                    about: ch.about,
                    duration: ch.duration,
                    content: null, // No content yet - will be generated later
                    video_url: null
                }))
            };

            // Pass to parent component
            onGenerate(courseData);

            // Reset form
            setStep(1);
            setData({
                topic: '',
                description: '',
                difficulty: 'Beginner',
                duration: '1 hour',
                video: true,
                chapters: 4
            });

        } catch (err) {
            console.error('Failed to generate course:', err);
            setError(err.response?.data?.error || err.message || 'Failed to generate course. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-neutral-950/80 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-neutral-900 border border-neutral-800 rounded-3xl w-full max-w-2xl shadow-2xl relative overflow-hidden z-10"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-neutral-800 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400">
                                    <IconBrain size={24} />
                                </div>
                                <h2 className="text-xl font-bold text-white">Generate Custom Course</h2>
                            </div>
                            <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" disabled={loading}>
                                <IconX size={24} />
                            </button>
                        </div>

                        <div className="p-8">
                            {/* Error Message */}
                            {error && (
                                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                                    {error}
                                </div>
                            )}

                            {/* Progress Stepper */}
                            <div className="flex items-center justify-between mb-8 relative">
                                <div className="flex items-center gap-4">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${step >= 1 ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30' : 'bg-neutral-800 text-gray-500'}`}>1</div>
                                    <div className="flex flex-col">
                                        <span className={`text-sm font-bold ${step >= 1 ? 'text-white' : 'text-gray-500'}`}>Basics</span>
                                    </div>
                                </div>
                                <div className={`h-0.5 flex-1 mx-4 rounded-full transition-all duration-500 ${step >= 2 ? 'bg-cyan-500' : 'bg-neutral-800'}`} />
                                <div className="flex items-center gap-4">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${step >= 2 ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30' : 'bg-neutral-800 text-gray-500'}`}>2</div>
                                    <div className="flex flex-col">
                                        <span className={`text-sm font-bold ${step >= 2 ? 'text-white' : 'text-gray-500'}`}>Details</span>
                                    </div>
                                </div>
                            </div>

                            <div className="min-h-[320px]">
                                {step === 1 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="space-y-6"
                                    >
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-300 ml-1">What do you want to learn?</label>
                                            <input
                                                type="text"
                                                value={data.topic}
                                                onChange={(e) => setData({ ...data, topic: e.target.value })}
                                                placeholder="e.g. Advanced Python Patterns"
                                                className="w-full bg-neutral-950/50 border border-neutral-800 rounded-xl p-4 text-white placeholder-gray-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                                autoFocus
                                                disabled={loading}
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-gray-300 ml-1">Describe your goals</label>
                                            <textarea
                                                value={data.description}
                                                onChange={(e) => setData({ ...data, description: e.target.value })}
                                                placeholder="I want to master decorators, generators..."
                                                className="w-full h-32 bg-neutral-950/50 border border-neutral-800 rounded-xl p-4 text-white placeholder-gray-600 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all resize-none"
                                                disabled={loading}
                                            />
                                        </div>
                                    </motion.div>
                                )}

                                {step === 2 && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        className="space-y-6"
                                    >
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-gray-300 ml-1">Difficulty</label>
                                                <div className="relative">
                                                    <select
                                                        value={data.difficulty}
                                                        onChange={(e) => setData({ ...data, difficulty: e.target.value })}
                                                        className="w-full bg-neutral-950/50 border border-neutral-800 rounded-xl p-4 text-white focus:border-cyan-500 outline-none appearance-none cursor-pointer"
                                                        disabled={loading}
                                                    >
                                                        <option>Beginner</option>
                                                        <option>Intermediate</option>
                                                        <option>Advanced</option>
                                                    </select>
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">▼</div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-gray-300 ml-1">Duration</label>
                                                <div className="relative">
                                                    <IconClock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                                    <select
                                                        value={data.duration}
                                                        onChange={(e) => setData({ ...data, duration: e.target.value })}
                                                        className="w-full bg-neutral-950/50 border border-neutral-800 rounded-xl p-4 pl-11 text-white focus:border-cyan-500 outline-none appearance-none cursor-pointer"
                                                        disabled={loading}
                                                    >
                                                        <option>1 hour</option>
                                                        <option>2 hours</option>
                                                        <option>More than 3 hours</option>
                                                    </select>
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">▼</div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-gray-300 ml-1">Chapters</label>
                                                <div className="relative">
                                                    <IconListNumbers className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                                    <input
                                                        type="number"
                                                        min="1" max="20"
                                                        value={data.chapters}
                                                        onChange={(e) => setData({ ...data, chapters: e.target.value })}
                                                        className="w-full bg-neutral-950/50 border border-neutral-800 rounded-xl p-4 pl-11 text-white focus:border-cyan-500 outline-none"
                                                        disabled={loading}
                                                    />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-gray-300 ml-1">Format</label>
                                                <div
                                                    onClick={() => !loading && setData({ ...data, video: !data.video })}
                                                    className={`w-full p-4 rounded-xl border transition-all flex items-center justify-between ${loading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} group ${data.video ? 'bg-cyan-500/10 border-cyan-500/50' : 'bg-neutral-950/50 border-neutral-800'}`}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <div className={`p-1.5 rounded-lg ${data.video ? 'bg-cyan-500 text-white' : 'bg-neutral-800 text-gray-500'}`}>
                                                            <IconVideo size={16} />
                                                        </div>
                                                        <span className={`text-sm font-medium ${data.video ? 'text-white' : 'text-gray-400'}`}>Video</span>
                                                    </div>
                                                    <div className={`w-10 h-5 rounded-full relative transition-colors ${data.video ? 'bg-cyan-500' : 'bg-neutral-700'}`}>
                                                        <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${data.video ? 'left-6' : 'left-1'}`} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </div>

                            {/* Footer Actions */}
                            <div className="flex justify-between items-center pt-6 border-t border-neutral-800">
                                {step === 1 ? (
                                    <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors font-medium" disabled={loading}>Cancel</button>
                                ) : (
                                    <button onClick={() => setStep(1)} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors" disabled={loading}>
                                        <IconChevronLeft size={18} /> Back
                                    </button>
                                )}

                                {step === 1 ? (
                                    <button
                                        onClick={() => data.topic && setStep(2)}
                                        disabled={!data.topic || loading}
                                        className="bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
                                    >
                                        Next <IconChevronRight size={18} />
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleGenerate}
                                        disabled={loading}
                                        className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-cyan-500/25 transition-all flex items-center gap-2 transform hover:scale-105"
                                    >
                                        {loading ? (
                                            <>
                                                <IconLoader2 size={18} className="animate-spin" /> Generating...
                                            </>
                                        ) : (
                                            <>
                                                <IconWand size={18} /> Generate
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Background Decoration */}
                        <div className="absolute -top-20 -right-20 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
