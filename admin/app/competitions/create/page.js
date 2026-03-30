"use client";
import React, { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconCalendar,
    IconTrophy,
    IconPlus,
    IconTrash,
    IconArrowRight,
    IconCheck,
    IconChevronLeft,
    IconSparkles,
    IconBrain
} from '@tabler/icons-react';
import { useRouter, useSearchParams } from 'next/navigation';

function CreateCompetitionContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [currentStep, setCurrentStep] = useState(1);

    const [formData, setFormData] = useState({
        title: "",
        type: "Mixed",
        startDate: "",
        endDate: "",
        sections: []
    });

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const addSection = () => {
        setFormData(prev => ({
            ...prev,
            sections: [
                ...prev.sections,
                { id: Date.now(), type: "Aptitude", count: 10, difficulty: "Medium", topics: "", duration: 30, codingSubType: "quiz" }
            ]
        }));
    };

    const updateSection = (id, field, value) => {
        setFormData(prev => ({
            ...prev,
            sections: prev.sections.map(sec => sec.id === id ? { ...sec, [field]: value } : sec)
        }));
    };

    const removeSection = (id) => {
        setFormData(prev => ({
            ...prev,
            sections: prev.sections.filter(sec => sec.id !== id)
        }));
    };

    const handleNext = async () => {
        if (currentStep === 1) {
            if (!formData.title || !formData.startDate || !formData.endDate) return;
            setCurrentStep(2);
        } else {
            console.log("Generating Competition:", formData);

            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/create`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });

                const data = await response.json();

                if (data.success) {
                    // Redirect to the competition management page
                    router.push(`/competitions/${data.data.id || data.data._id}`);
                } else {
                    alert('Failed to create competition: ' + (data.error || data.message || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error creating competition:', error);
                alert(`Error connecting to server: ${error.message}`);
            }
        }
    };

    return (
        <div className="max-w-4xl mx-auto min-h-[80vh] flex flex-col">

            {/* Progress Header */}
            <div className="mb-12">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors"
                >
                    <IconChevronLeft size={18} className="mr-1" /> Back to Competitions
                </button>

                <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-6">Create New Competition</h1>

                <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-2 ${currentStep >= 1 ? 'text-violet-400' : 'text-gray-600'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 font-bold ${currentStep >= 1 ? 'border-violet-500 bg-violet-500/10' : 'border-gray-700'}`}>1</div>
                        <span className="font-medium">Basic Details</span>
                    </div>
                    <div className={`h-1 w-16 ${currentStep >= 2 ? 'bg-violet-500' : 'bg-gray-800'}`} />
                    <div className={`flex items-center gap-2 ${currentStep >= 2 ? 'text-violet-400' : 'text-gray-600'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 font-bold ${currentStep >= 2 ? 'border-violet-500 bg-violet-500/10' : 'border-gray-700'}`}>2</div>
                        <span className="font-medium">Structure & Sections</span>
                    </div>
                </div>
            </div>

            {/* Step Content */}
            <div className="flex-1">
                <AnimatePresence mode="wait">
                    {/* Step 1: Basic Details */}
                    {currentStep === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-6 max-w-2xl bg-neutral-900 border border-neutral-800 p-8 rounded-2xl"
                        >
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-gray-400 text-sm font-medium mb-2">Competition Name</label>
                                    <input
                                        type="text"
                                        className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500/50 transition-all"
                                        placeholder="e.g. Annual Tech Olympiad 2025"
                                        value={formData.title}
                                        onChange={(e) => updateFormData('title', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-gray-400 text-sm font-medium mb-2">Organized By</label>
                                    <input
                                        type="text"
                                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-4 py-3 text-gray-500 focus:outline-none cursor-not-allowed"
                                        value="Admin"
                                        readOnly
                                    />
                                </div>

                                <div>
                                    <label className="block text-gray-400 text-sm font-medium mb-2">Competition Type</label>
                                    <select
                                        className="w-full bg-black border border-neutral-800 rounded-xl px-4 py-3 text-white focus:border-violet-500 focus:outline-none"
                                        value={formData.type}
                                        onChange={(e) => updateFormData('type', e.target.value)}
                                    >
                                        <option value="Mixed">Mixed (Coding + Aptitude)</option>
                                        <option value="Coding">Coding Only</option>
                                        <option value="Aptitude">Aptitude Only</option>
                                        <option value="Hackathon">Hackathon</option>
                                    </select>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-gray-400 text-sm font-medium mb-2">Start Date & Time</label>
                                        <div className="relative">
                                            <IconCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                            <input
                                                type="datetime-local"
                                                className="w-full bg-black border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-white focus:border-violet-500 focus:outline-none [color-scheme:dark]"
                                                value={formData.startDate}
                                                onChange={(e) => updateFormData('startDate', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-gray-400 text-sm font-medium mb-2">End Date & Time</label>
                                        <div className="relative">
                                            <IconCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                            <input
                                                type="datetime-local"
                                                className="w-full bg-black border border-neutral-800 rounded-xl pl-10 pr-4 py-3 text-white focus:border-violet-500 focus:outline-none [color-scheme:dark]"
                                                value={formData.endDate}
                                                onChange={(e) => updateFormData('endDate', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 2: Sections */}
                    {currentStep === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-6"
                        >
                            {/* Sections List */}
                            <div className="space-y-4">
                                {formData.sections.length === 0 && (
                                    <div className="text-center py-8 text-gray-500">
                                        No sections added yet. Click Add Section to begin.
                                    </div>
                                )}
                                {formData.sections.map((section, index) => (
                                    <motion.div
                                        key={section.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-neutral-900 border border-neutral-800 p-6 rounded-xl relative group"
                                    >
                                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => removeSection(section.id)} className="text-gray-500 hover:text-red-400">
                                                <IconTrash size={18} />
                                            </button>
                                        </div>

                                        <h3 className="text-white font-medium mb-4 flex items-center gap-2">
                                            <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs border border-violet-500/30">{index + 1}</span>
                                            Section {index + 1}
                                        </h3>

                                        <div className={`grid grid-cols-1 ${section.type === 'Coding' ? 'md:grid-cols-6' : 'md:grid-cols-5'} gap-4`}>
                                            <div className="md:col-span-1">
                                                <label className="block text-gray-500 text-xs mb-1.5 uppercase tracking-wider">Type</label>
                                                <select
                                                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-violet-500 focus:outline-none"
                                                    value={section.type}
                                                    onChange={(e) => updateSection(section.id, 'type', e.target.value)}
                                                >
                                                    <option value="Aptitude">Aptitude</option>
                                                    <option value="Coding">Coding</option>
                                                    <option value="Verbal">Verbal</option>
                                                    <option value="Logical">Logical Reasoning</option>
                                                </select>
                                            </div>

                                            {section.type === 'Coding' && (
                                                <div className="md:col-span-1">
                                                    <label className="block text-gray-500 text-xs mb-1.5 uppercase tracking-wider">Coding Mode</label>
                                                    <select
                                                        className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-violet-500 focus:outline-none"
                                                        value={section.codingSubType}
                                                        onChange={(e) => updateSection(section.id, 'codingSubType', e.target.value)}
                                                    >
                                                        <option value="quiz">Quiz</option>
                                                        <option value="problems">Problems</option>
                                                    </select>
                                                </div>
                                            )}

                                            <div className="md:col-span-1">
                                                <label className="block text-gray-500 text-xs mb-1.5 uppercase tracking-wider">Count</label>
                                                <input
                                                    type="number"
                                                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-violet-500 focus:outline-none"
                                                    value={section.count}
                                                    onChange={(e) => updateSection(section.id, 'count', e.target.value)}
                                                />
                                            </div>

                                            <div className="md:col-span-1">
                                                <label className="block text-gray-500 text-xs mb-1.5 uppercase tracking-wider">Difficulty</label>
                                                <select
                                                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-violet-500 focus:outline-none"
                                                    value={section.difficulty}
                                                    onChange={(e) => updateSection(section.id, 'difficulty', e.target.value)}
                                                >
                                                    <option value="Easy">Easy</option>
                                                    <option value="Medium">Medium</option>
                                                    <option value="Hard">Hard</option>
                                                    <option value="Mixed">Mixed</option>
                                                </select>
                                            </div>

                                            <div className="md:col-span-1">
                                                <label className="block text-gray-500 text-xs mb-1.5 uppercase tracking-wider">Duration (Min)</label>
                                                <input
                                                    type="number"
                                                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-violet-500 focus:outline-none"
                                                    value={section.duration}
                                                    onChange={(e) => updateSection(section.id, 'duration', e.target.value)}
                                                />
                                            </div>

                                            <div className="md:col-span-1">
                                                <label className="block text-gray-500 text-xs mb-1.5 uppercase tracking-wider">Topics</label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Arrays, Trees..."
                                                    className="w-full bg-black border border-neutral-800 rounded-lg px-3 py-2 text-white text-sm focus:border-violet-500 focus:outline-none"
                                                    value={section.topics}
                                                    onChange={(e) => updateSection(section.id, 'topics', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}

                                <button
                                    onClick={addSection}
                                    className="w-full border-2 border-dashed border-neutral-800 rounded-xl p-4 flex items-center justify-center gap-2 text-gray-400 hover:text-white hover:border-violet-500/50 hover:bg-violet-500/5 transition-all"
                                >
                                    <IconPlus size={20} />
                                    <span>Add Section</span>
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer Actions */}
            <div className="pt-8 mt-8 border-t border-neutral-800 flex justify-end gap-4">
                {currentStep === 2 && (
                    <button
                        onClick={() => setCurrentStep(1)}
                        className="px-6 py-3 rounded-xl font-medium text-gray-400 hover:text-white hover:bg-neutral-800 transition-colors"
                    >
                        Back
                    </button>
                )}
                <button
                    onClick={handleNext}
                    className="flex items-center gap-2 px-8 py-3 bg-white text-black rounded-xl font-bold hover:bg-gray-200 transition-colors shadow-lg shadow-white/10"
                >
                    {currentStep === 1 ? (
                        <>Next Step <IconArrowRight size={18} /></>
                    ) : (
                        <>Generate <IconTrophy size={18} /></>
                    )}
                </button>
            </div>

        </div>
    );
}

export default function CreateCompetitionPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <CreateCompetitionContent />
        </Suspense>
    );
}
