'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { IconMail, IconArrowLeft, IconCheck } from '@tabler/icons-react';

export default function ForgotPassword() {
    const router = useRouter();
    const { resetPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [isNavigating, setIsNavigating] = useState(false);

    const handleNavigation = (path) => {
        setIsNavigating(true);
        router.push(path);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const { error: resetError } = await resetPassword(email);

        if (resetError) {
            setError(resetError.message);
            setLoading(false);
            return;
        }

        setSuccess(true);
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-purple-900 to-neutral-900 flex items-center justify-center px-4 relative">
            {/* Navigation Loading Overlay */}
            {isNavigating && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}

            <motion.div
                className="max-w-md w-full bg-neutral-800 border border-neutral-700 rounded-2xl p-8 shadow-2xl relative z-10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <button
                    onClick={() => handleNavigation('/sign-in')}
                    className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors text-sm"
                >
                    <IconArrowLeft size={16} className="mr-2" /> Back to Sign In
                </button>
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Forgot Password?</h1>
                    <p className="text-gray-400">Enter your email for reset instructions</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
                        {error}
                    </div>
                )}

                {success ? (
                    <div className="text-center space-y-4">
                        <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                            <IconCheck size={32} className="text-green-500" />
                        </div>
                        <h3 className="text-xl font-medium text-white">Check your email</h3>
                        <p className="text-gray-400 text-sm">
                            We have sent password reset instructions to <strong>{email}</strong>
                        </p>
                        <p className="text-xs text-gray-500">
                            Check your spam folder if it doesn't appear within a few minutes.
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Email Address
                            </label>
                            <div className="relative">
                                <IconMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    required
                                    placeholder="name@example.com"
                                />
                            </div>
                        </div>

                        <motion.button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 disabled:opacity-50"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            {loading ? 'Sending Instructions...' : 'Reset Password'}
                        </motion.button>
                    </form>
                )}
            </motion.div>
        </div>
    );
}
