"use client";
import React, { useState } from 'react';
import {
    IconUser,
    IconLock,
    IconBell,
    IconDatabase,
    IconCreditCard,
    IconBrain
} from '@tabler/icons-react';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('profile');

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <IconUser size={18} /> },
        { id: 'security', label: 'Security', icon: <IconLock size={18} /> },
        { id: 'ai-config', label: 'AI Governance', icon: <IconBrain size={18} /> },
        { id: 'logs', label: 'System Logs', icon: <IconDatabase size={18} /> },
    ];

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">Settings</h1>
                <p className="text-gray-400 mt-2">Manage your admin preferences and account settings.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Sidebar Tabs */}
                <div className="w-full md:w-64 space-y-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${activeTab === tab.id
                                ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/20'
                                : 'text-gray-400 hover:bg-neutral-800 hover:text-white'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-2xl p-8 min-h-[500px]">

                    {activeTab === 'profile' && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold text-white mb-6">Profile Information</h2>

                            <div className="flex items-center gap-6 mb-8">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-3xl font-bold text-white">
                                    A
                                </div>
                                <button className="px-4 py-2 bg-neutral-800 border border-neutral-700 text-white rounded-lg hover:bg-neutral-700 transition-colors">
                                    Upload New Picture
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">First Name</label>
                                    <input type="text" defaultValue="Admin" className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">Last Name</label>
                                    <input type="text" defaultValue="User" className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:outline-none" />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-sm font-medium text-gray-400">Email Address</label>
                                    <input type="email" defaultValue="admin@kyorime.ai" className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:outline-none" />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-neutral-800 flex justify-end">
                                <button className="px-6 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-500 transition-colors">
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold text-white mb-6">Security Settings</h2>
                            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-500 text-sm">
                                Two-factor authentication is recommended for admin accounts.
                            </div>
                            <button className="text-gray-400 hover:text-white">Change Password</button>
                        </div>
                    )}

                    {activeTab === 'ai-config' && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold text-white mb-6">AI Governance</h2>

                            <div className="space-y-4">
                                <div className="p-4 bg-neutral-800 rounded-xl border border-neutral-700">
                                    <h3 className="text-sm font-bold text-gray-300 mb-2 uppercase tracking-wider">Active System Prompt</h3>
                                    <textarea
                                        className="w-full bg-black border border-neutral-700 rounded-lg p-3 text-sm text-gray-300 h-32 focus:border-violet-500 focus:outline-none"
                                        defaultValue="You are an expert technical interviewer for Kyorime (きょりめ) Platform. Generate professional, role-specific questions for technical assessments. Ensure precision and difficulty levels are respected."
                                    />
                                    <p className="text-[10px] text-gray-500 mt-2 italic">Changes take effect immediately for all new generations.</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-neutral-800 rounded-xl border border-neutral-700">
                                        <h3 className="text-xs font-bold text-gray-400 mb-1 uppercase">Preferred Model</h3>
                                        <select className="w-full bg-black border border-neutral-700 rounded-lg p-2 text-sm text-white focus:outline-none">
                                            <option>Llama 3.3 70B (Versatile)</option>
                                            <option>GPT-4o</option>
                                            <option>Claude 3.5 Sonnet</option>
                                        </select>
                                    </div>
                                    <div className="p-4 bg-neutral-800 rounded-xl border border-neutral-700">
                                        <h3 className="text-xs font-bold text-gray-400 mb-1 uppercase">Creativity Level</h3>
                                        <input type="range" className="w-full accent-violet-500" min="0" max="1" step="0.1" defaultValue="0.7" />
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <h3 className="text-sm font-bold text-gray-300 mb-4">Feature Toggles</h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center p-3 bg-neutral-800/50 rounded-lg border border-neutral-800">
                                            <span className="text-sm text-gray-400">Enable AI Resume Tailoring</span>
                                            <div className="w-10 h-5 bg-violet-600 rounded-full flex items-center px-1">
                                                <div className="w-3 h-3 bg-white rounded-full ml-auto"></div>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center p-3 bg-neutral-800/50 rounded-lg border border-neutral-800">
                                            <span className="text-sm text-gray-400">Strict Coding Evaluation</span>
                                            <div className="w-10 h-5 bg-neutral-700 rounded-full flex items-center px-1">
                                                <div className="w-3 h-3 bg-white rounded-full"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-neutral-800 flex justify-end">
                                <button className="px-6 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-500 transition-colors">
                                    Update AI Policy
                                </button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'logs' && (
                        <div className="space-y-6 h-full flex flex-col">
                            <h2 className="text-xl font-bold text-white mb-4">System Logs</h2>
                            <div className="flex-1 bg-black rounded-lg border border-neutral-800 font-mono text-xs overflow-auto p-4 space-y-2">
                                <p className="text-green-500">[2024-03-24 10:45:12] INFO: AI Interview generation successful (Tokens: 1450)</p>
                                <p className="text-gray-500">[2024-03-24 10:46:01] DBG: Fetched user profile (ID: u84k2)</p>
                                <p className="text-green-500">[2024-03-24 10:48:22] INFO: New competition created by Admin</p>
                                <p className="text-amber-500">[2024-03-24 10:50:05] WARN: Rate limit approaching for user_98</p>
                                <p className="text-red-500">[2024-03-24 10:52:19] ERR: Failed to send email to client@null.com</p>
                                <p className="text-gray-500">[2024-03-24 10:55:00] DBG: Background sync completed</p>
                            </div>
                            <button className="text-gray-500 hover:text-white text-sm">Download Full Logs (.log)</button>
                        </div>
                    )}

                    {/* Placeholders for other tabs */}
                    {activeTab !== 'profile' && activeTab !== 'security' && activeTab !== 'ai-config' && activeTab !== 'logs' && (
                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                            <p>Settings for {activeTab} coming soon.</p>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
