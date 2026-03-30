"use client";
import React, { useEffect, useMemo, useState } from 'react';
import {
    IconUser,
    IconLock,
    IconDatabase,
    IconBrain,
    IconLoader2
} from '@tabler/icons-react';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('profile');
    const [adminUser, setAdminUser] = useState(null);
    const [snapshot, setSnapshot] = useState({ stats: null, analytics: null });
    const [snapshotLoading, setSnapshotLoading] = useState(true);
    const [aiConfig, setAiConfig] = useState({
        systemPrompt: '',
        model: 'llama-3.3-70b-versatile',
        creativity: 0.7,
        enableResumeTailoring: true,
        strictCodingEvaluation: false
    });
    const [configSavedAt, setConfigSavedAt] = useState('');
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <IconUser size={18} /> },
        { id: 'security', label: 'Security', icon: <IconLock size={18} /> },
        { id: 'ai-config', label: 'AI Governance', icon: <IconBrain size={18} /> },
        { id: 'logs', label: 'System Logs', icon: <IconDatabase size={18} /> },
    ];

    const fetchSnapshot = async () => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            setSnapshotLoading(false);
            return;
        }

        try {
            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            };

            const [statsRes, analyticsRes] = await Promise.all([
                fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/stats`, {
                    headers,
                    cache: 'no-store'
                }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/analytics`, {
                    headers,
                    cache: 'no-store'
                })
            ]);

            const [statsJson, analyticsJson] = await Promise.all([
                statsRes.json(),
                analyticsRes.json()
            ]);

            setSnapshot({
                stats: statsJson?.success ? statsJson.data : null,
                analytics: analyticsJson?.success ? analyticsJson.data : null
            });
        } catch (error) {
            console.error('Failed to fetch settings snapshot:', error);
        } finally {
            setSnapshotLoading(false);
        }
    };

    useEffect(() => {
        try {
            const parsed = JSON.parse(localStorage.getItem('adminUser') || 'null');
            setAdminUser(parsed);

            const savedAiConfig = JSON.parse(localStorage.getItem('adminAiConfig') || 'null');
            if (savedAiConfig) {
                setAiConfig((prev) => ({ ...prev, ...savedAiConfig }));
            }

            const savedAt = localStorage.getItem('adminAiConfigSavedAt');
            if (savedAt) {
                setConfigSavedAt(savedAt);
            }
        } catch (e) {
            console.error('Failed to parse admin user:', e);
        }

        fetchSnapshot();

        const handleFocus = () => fetchSnapshot();
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchSnapshot();
            }
        };
        const handleRealtimeEvent = () => fetchSnapshot();

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('admin-realtime-event', handleRealtimeEvent);

        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('admin-realtime-event', handleRealtimeEvent);
        };
    }, []);

    const profileData = useMemo(() => {
        const fullName = adminUser?.full_name || adminUser?.name || 'Admin User';
        const [firstName = 'Admin', ...rest] = fullName.trim().split(' ');
        const lastName = rest.join(' ') || '-';
        return {
            firstName,
            lastName,
            fullName,
            email: adminUser?.email || 'Unavailable',
            role: adminUser?.role || 'Admin',
            initial: fullName?.charAt(0)?.toUpperCase() || 'A'
        };
    }, [adminUser]);

    const logLines = useMemo(() => {
        const now = new Date();
        const stamp = (minutesAgo = 0) => {
            const d = new Date(now.getTime() - minutesAgo * 60000);
            return d.toISOString().replace('T', ' ').slice(0, 19);
        };

        const lines = [];
        if (snapshot?.stats?.stats?.totalStudents !== undefined) {
            lines.push({
                level: 'INFO',
                text: `[${stamp(0)}] INFO: Active students tracked: ${snapshot.stats.stats.totalStudents}`
            });
        }
        if (snapshot?.analytics?.totalAssessments !== undefined) {
            lines.push({
                level: 'INFO',
                text: `[${stamp(1)}] INFO: Total assessments indexed: ${snapshot.analytics.totalAssessments}`
            });
        }
        if (snapshot?.analytics?.avgReadiness !== undefined) {
            lines.push({
                level: 'DBG',
                text: `[${stamp(2)}] DBG: Avg readiness score: ${snapshot.analytics.avgReadiness}/1000`
            });
        }
        if (snapshot?.stats?.recentActivities?.[0]?.message) {
            lines.push({
                level: 'INFO',
                text: `[${stamp(3)}] INFO: Recent activity: ${snapshot.stats.recentActivities[0].message}`
            });
        }

        return lines;
    }, [snapshot]);

    const saveAiConfig = () => {
        const stamp = new Date().toLocaleString();
        localStorage.setItem('adminAiConfig', JSON.stringify(aiConfig));
        localStorage.setItem('adminAiConfigSavedAt', stamp);
        setConfigSavedAt(stamp);
    };

    const handleAdminPasswordChange = async (e) => {
        e.preventDefault();
        setPasswordMessage('');
        setPasswordError('');

        if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
            setPasswordError('All fields are required.');
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordError('New password must be at least 8 characters.');
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('New password and confirm password do not match.');
            return;
        }

        const token = localStorage.getItem('adminToken');
        if (!token) {
            setPasswordError('Admin session not found. Please login again.');
            return;
        }

        setPasswordLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/change-password`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(passwordForm)
            });

            const data = await res.json();
            if (!data.success) {
                setPasswordError(data.message || data.error || 'Failed to change password.');
                return;
            }

            setPasswordMessage('Password updated successfully.');
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            console.error('Failed to change admin password:', error);
            setPasswordError('Failed to change password. Please try again.');
        } finally {
            setPasswordLoading(false);
        }
    };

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
                <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-2xl p-8 min-h-125">

                    {activeTab === 'profile' && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold text-white mb-6">Profile Information</h2>

                            <div className="flex items-center gap-6 mb-8 p-4 bg-neutral-800/50 border border-neutral-800 rounded-xl">
                                <div className="w-16 h-16 rounded-full bg-linear-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-2xl font-bold text-white">
                                    {profileData.initial}
                                </div>
                                <div>
                                    <p className="text-white font-semibold">{profileData.fullName}</p>
                                    <p className="text-gray-400 text-sm">Role: {profileData.role}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">First Name</label>
                                    <input type="text" value={profileData.firstName} readOnly className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">Last Name</label>
                                    <input type="text" value={profileData.lastName} readOnly className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none" />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-sm font-medium text-gray-400">Email Address</label>
                                    <input type="email" value={profileData.email} readOnly className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none" />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-neutral-800">
                                <p className="text-sm text-gray-400">Profile data is synced from your authenticated admin session.</p>
                            </div>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-bold text-white mb-6">Security Settings</h2>
                            <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-500 text-sm">
                                Two-factor authentication is recommended for admin accounts.
                            </div>

                            <form onSubmit={handleAdminPasswordChange} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">Current Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                                        className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                                        className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:outline-none"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-400">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                                        className="w-full bg-black border border-neutral-800 rounded-lg px-4 py-2 text-white focus:border-violet-500 focus:outline-none"
                                    />
                                </div>

                                {passwordError && (
                                    <p className="text-sm text-red-400">{passwordError}</p>
                                )}
                                {passwordMessage && (
                                    <p className="text-sm text-green-400">{passwordMessage}</p>
                                )}

                                <button
                                    type="submit"
                                    disabled={passwordLoading}
                                    className="px-5 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-500 transition-colors disabled:opacity-60"
                                >
                                    {passwordLoading ? 'Updating...' : 'Change Password'}
                                </button>
                            </form>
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
                                        value={aiConfig.systemPrompt}
                                        onChange={(e) => setAiConfig((prev) => ({ ...prev, systemPrompt: e.target.value }))}
                                        placeholder="Define system prompt policy..."
                                    />
                                    <p className="text-[10px] text-gray-500 mt-2 italic">Changes are saved dynamically for this admin session.</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-neutral-800 rounded-xl border border-neutral-700">
                                        <h3 className="text-xs font-bold text-gray-400 mb-1 uppercase">Preferred Model</h3>
                                        <select
                                            className="w-full bg-black border border-neutral-700 rounded-lg p-2 text-sm text-white focus:outline-none"
                                            value={aiConfig.model}
                                            onChange={(e) => setAiConfig((prev) => ({ ...prev, model: e.target.value }))}
                                        >
                                            <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Versatile)</option>
                                            <option value="gpt-4o">GPT-4o</option>
                                            <option value="claude-3.5-sonnet">Claude 3.5 Sonnet</option>
                                        </select>
                                    </div>
                                    <div className="p-4 bg-neutral-800 rounded-xl border border-neutral-700">
                                        <h3 className="text-xs font-bold text-gray-400 mb-1 uppercase">Creativity Level</h3>
                                        <input
                                            type="range"
                                            className="w-full accent-violet-500"
                                            min="0"
                                            max="1"
                                            step="0.1"
                                            value={aiConfig.creativity}
                                            onChange={(e) => setAiConfig((prev) => ({ ...prev, creativity: Number(e.target.value) }))}
                                        />
                                        <p className="text-[10px] text-gray-500 mt-1">Current: {aiConfig.creativity.toFixed(1)}</p>
                                    </div>
                                </div>

                                <div className="pt-4">
                                    <h3 className="text-sm font-bold text-gray-300 mb-4">Feature Toggles</h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center p-3 bg-neutral-800/50 rounded-lg border border-neutral-800">
                                            <span className="text-sm text-gray-400">Enable AI Resume Tailoring</span>
                                            <button
                                                onClick={() => setAiConfig((prev) => ({ ...prev, enableResumeTailoring: !prev.enableResumeTailoring }))}
                                                className={`w-10 h-5 rounded-full flex items-center px-1 transition-colors ${aiConfig.enableResumeTailoring ? 'bg-violet-600' : 'bg-neutral-700'}`}
                                            >
                                                <div className={`w-3 h-3 bg-white rounded-full transition-transform ${aiConfig.enableResumeTailoring ? 'translate-x-5' : ''}`}></div>
                                            </button>
                                        </div>
                                        <div className="flex justify-between items-center p-3 bg-neutral-800/50 rounded-lg border border-neutral-800">
                                            <span className="text-sm text-gray-400">Strict Coding Evaluation</span>
                                            <button
                                                onClick={() => setAiConfig((prev) => ({ ...prev, strictCodingEvaluation: !prev.strictCodingEvaluation }))}
                                                className={`w-10 h-5 rounded-full flex items-center px-1 transition-colors ${aiConfig.strictCodingEvaluation ? 'bg-violet-600' : 'bg-neutral-700'}`}
                                            >
                                                <div className={`w-3 h-3 bg-white rounded-full transition-transform ${aiConfig.strictCodingEvaluation ? 'translate-x-5' : ''}`}></div>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-neutral-800 flex justify-end">
                                <button
                                    onClick={saveAiConfig}
                                    className="px-6 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-500 transition-colors"
                                >
                                    Update AI Policy
                                </button>
                            </div>
                            {configSavedAt && (
                                <p className="text-xs text-gray-500 text-right">Last saved: {configSavedAt}</p>
                            )}
                        </div>
                    )}

                    {activeTab === 'logs' && (
                        <div className="space-y-6 h-full flex flex-col">
                            <h2 className="text-xl font-bold text-white mb-4">System Logs</h2>
                            <div className="flex-1 bg-black rounded-lg border border-neutral-800 font-mono text-xs overflow-auto p-4 space-y-2">
                                {snapshotLoading ? (
                                    <div className="h-full flex items-center justify-center text-gray-500 gap-2">
                                        <IconLoader2 size={16} className="animate-spin" />
                                        Loading live logs...
                                    </div>
                                ) : logLines.length === 0 ? (
                                    <p className="text-gray-500">No live log entries available from current metrics snapshot.</p>
                                ) : (
                                    logLines.map((line, idx) => (
                                        <p
                                            key={`${line.level}-${idx}`}
                                            className={
                                                line.level === 'ERR' ? 'text-red-500' :
                                                    line.level === 'WARN' ? 'text-amber-500' :
                                                        line.level === 'INFO' ? 'text-green-500' : 'text-gray-500'
                                            }
                                        >
                                            {line.text}
                                        </p>
                                    ))
                                )}
                            </div>
                            <button
                                onClick={fetchSnapshot}
                                className="text-gray-500 hover:text-white text-sm"
                            >
                                Refresh Logs
                            </button>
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
