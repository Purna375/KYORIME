"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { IconBrandGoogle, IconBrandGithub, IconMail, IconLock, IconUser } from '@tabler/icons-react';

export default function SignUp() {
  const router = useRouter();
  const { signUp, signInWithOAuth } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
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

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const { data, error: signUpError } = await signUp(
      formData.email,
      formData.password,
      formData.fullName
    );

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Router push will happen in the background, keep spinner if needed or just redirect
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
        className="max-w-xl w-full relative z-10"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Brand Header - MORE SPACIOUS */}
        <div className="flex flex-col items-center mb-5 md:mb-6">
          <Link href="/" className="group flex flex-row items-center gap-4">
            <motion.img
              src="/logo.png"
              alt="Kyorime Logo"
              className="w-14 h-14 object-contain drop-shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              whileHover={{ scale: 1.05 }}
            />
            <div className="text-left">
              <h1 className="text-3xl font-extrabold text-white uppercase">Kyorime</h1>
              <p className="text-xs text-zinc-500 uppercase tracking-[0.4em] font-medium opacity-80">Platform for Excellence</p>
            </div>
          </Link>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-xl rounded-[2.5rem] p-8 md:p-12 shadow-3xl">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-white">Create Account</h2>
            <p className="text-sm text-zinc-400 mt-1">Join the next generation of professional talent.</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-4 bg-red-500/5 border border-red-500/20 rounded-2xl text-red-400 text-xs flex items-center gap-3"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0"></div>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2.5">
                  Full Name
                </label>
                <div className="relative group">
                  <IconUser className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-white transition-colors" size={18} />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full pl-12 pr-4 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-all font-medium"
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2.5">
                  Email Address
                </label>
                <div className="relative group">
                  <IconMail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-white transition-colors" size={18} />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-12 pr-4 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-all font-medium"
                    placeholder="name@company.com"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2.5">
                  Secure Password
                </label>
                <div className="relative group">
                  <IconLock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-white transition-colors" size={18} />
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-12 pr-4 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-all font-medium"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2.5">
                  Confirm Password
                </label>
                <div className="relative group">
                  <IconLock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-white transition-colors" size={18} />
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full pl-12 pr-4 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-500 transition-all font-medium"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || isNavigating}
              className="w-full py-4.5 bg-white text-black rounded-2xl font-black text-sm hover:bg-zinc-200 transition-all disabled:opacity-50 mt-2 active:scale-95 shadow-xl shadow-white/5"
            >
              {loading ? 'REGISTERING...' : 'CREATE ACCOUNT'}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-[0.3em]">
              <span className="px-6 bg-[#0a0a0a] text-zinc-500">Social Registration</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              className="py-4 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center gap-3 text-zinc-400 hover:text-white transition-all text-sm font-bold"
            >
              <IconBrandGoogle size={20} />
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth('github')}
              className="py-4 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center justify-center gap-3 text-zinc-400 hover:text-white transition-all text-sm font-bold"
            >
              <IconBrandGithub size={20} />
              <span>GitHub</span>
            </button>
          </div>
        </div>

        <p className="text-center text-zinc-500 text-xs mt-8">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => handleNavigation('/sign-in')}
            className="text-white font-bold hover:underline underline-offset-8 transition-all"
          >
            Sign In
          </button>
        </p>
      </motion.div>
    </div>
  );
}

