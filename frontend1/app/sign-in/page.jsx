"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { IconBrandGoogle, IconBrandGithub, IconMail, IconLock } from '@tabler/icons-react';

export default function SignIn() {
  const router = useRouter();
  const { signIn, signInWithOAuth } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [isNavigating, setIsNavigating] = useState(false);

  const handleNavigation = (path) => {
    setIsNavigating(true);
    router.push(path);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data, error: signInError } = await signIn(formData.email, formData.password);

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    // Success - let the router handle the push, keep loading state
    router.push('/dashboard');
  };

  const handleOAuth = async (provider) => {
    setError('');
    const { error: oauthError } = await signInWithOAuth(provider);

    if (oauthError) {
      setError(oauthError.message);
    }
  };

  return (
    <div className="h-screen bg-black flex items-center justify-center px-4 relative overflow-hidden">
      {/* Subtle Grid Background */}
      <div className="absolute inset-0 z-0 opacity-20"
        style={{ backgroundImage: 'radial-gradient(#222 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>

      {/* Navigation Loading Overlay */}
      {isNavigating && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md">
          <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
        </div>
      )}

      <motion.div
        className="max-w-md w-full relative z-10"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-10">
          <Link href="/" className="group flex items-center gap-3">
            <motion.img
              src="/logo.png"
              alt="Kyorime Logo"
              className="w-16 h-16 object-contain drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]"
              whileHover={{ scale: 1.05 }}
            />
            <div className="text-left">
              <h1 className="text-3xl font-extrabold text-white uppercase">Kyorime</h1>
              <p className="text-xs text-zinc-500 uppercase tracking-[0.4em] font-medium opacity-80">Platform for Excellence</p>
            </div>
          </Link>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-3xl">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">Welcome Back</h2>
            <p className="text-sm text-zinc-400 mt-1">Please enter your credentials to access your account.</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-4 bg-red-500/5 border border-red-500/20 rounded-xl text-red-400 text-xs flex items-center gap-3"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shrink-0"></div>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative group">
                <IconMail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-white transition-colors" size={18} />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  suppressHydrationWarning
                  className="w-full pl-12 pr-4 py-3.5 bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-all"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => handleNavigation('/forgot-password')}
                  className="text-[10px] font-bold text-zinc-400 hover:text-white uppercase tracking-wider transition-colors"
                >
                  Reset?
                </button>
              </div>
              <div className="relative group">
                <IconLock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-white transition-colors" size={18} />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  suppressHydrationWarning
                  className="w-full pl-12 pr-4 py-3.5 bg-zinc-950 border border-zinc-800 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || isNavigating}
              className="w-full py-4 bg-white text-black rounded-xl font-bold text-sm hover:bg-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-lg shadow-white/5 active:scale-95"
            >
              {loading ? 'Verifying...' : 'Sign In'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-[0.2em]">
              <span className="px-4 bg-[#0a0a0a] text-zinc-500">Social Login</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              className="py-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center gap-3 text-zinc-400 hover:text-white transition-all active:scale-95"
            >
              <IconBrandGoogle size={18} />
              <span className="text-xs font-semibold">Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth('github')}
              className="py-3 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center gap-3 text-zinc-400 hover:text-white transition-all active:scale-95"
            >
              <IconBrandGithub size={18} />
              <span className="text-xs font-semibold">GitHub</span>
            </button>
          </div>
        </div>

        <p className="text-center text-zinc-500 text-xs mt-8">
          New to the platform?{' '}
          <button
            type="button"
            onClick={() => handleNavigation('/sign-up')}
            className="text-white font-bold hover:underline underline-offset-4 decoration-zinc-500 transition-all"
          >
            Create Account
          </button>
        </p>
      </motion.div>
    </div>
  );
}

