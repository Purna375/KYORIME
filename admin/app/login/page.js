"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IconBrain, IconLock, IconMail, IconArrowRight, IconLoader2, IconAlertCircle } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    // Redirect if already authenticated
    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (token) {
            router.replace('/');
        }
    }, []); // Empty array - only check on mount

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (data.success) {
                // Store token in localStorage
                localStorage.setItem('adminToken', data.token);
                localStorage.setItem('adminUser', JSON.stringify(data.user));

                // Success animation then redirect
                router.push('/');
            } else {
                setError(data.message || 'Invalid credentials');
            }
        } catch (err) {
            setError('Connection failed. Please check if the server is running.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Orbs */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md relative z-10"
            >
                <div className="bg-neutral-900/50 backdrop-blur-xl border border-neutral-800 p-8 rounded-3xl shadow-2xl">
                    {/* Logo Section */}
                    <div className="flex flex-col items-center mb-8">
                        <div className="w-16 h-16 bg-linear-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-violet-500/20">
                            <IconBrain size={32} className="text-white" />
                        </div>
                        <h1 className="text-2xl font-black text-white tracking-tight">Kyorime<span className="text-violet-500">.Admin</span></h1>
                        <p className="text-gray-500 text-sm mt-1 font-medium italic">Secure Command Center Access</p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6 flex items-center gap-3 text-sm"
                        >
                            <IconAlertCircle size={18} />
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Admin Identity</label>
                            <div className="relative group">
                                <IconMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-violet-500 transition-colors" size={20} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@kyorime.com"
                                    required
                                    className="w-full bg-black/40 border border-neutral-800 focus:border-violet-500/50 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-violet-500/5 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Access Key</label>
                            <div className="relative group">
                                <IconLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-violet-500 transition-colors" size={20} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    className="w-full bg-black/40 border border-neutral-800 focus:border-violet-500/50 rounded-xl py-3 pl-12 pr-4 text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-violet-500/5 transition-all"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white text-black font-black py-3.5 rounded-xl hover:bg-violet-100 transition-all flex items-center justify-center gap-2 group cursor-pointer active:scale-[0.98]"
                        >
                            {loading ? (
                                <IconLoader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    Authorize Access
                                    <IconArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-neutral-800 text-center">
                        <p className="text-[10px] text-gray-600 font-bold uppercase tracking-[0.2em]">
                            Restricted Access Level 04
                        </p>
                    </div>
                </div>

                <p className="text-center text-gray-700 text-[10px] mt-6 font-bold uppercase tracking-widest">
                    &copy; 2026 KALKI AI SYSTEMS &bull; ALL RIGHTS RESERVED
                </p>
            </motion.div>
        </div>
    );
}
