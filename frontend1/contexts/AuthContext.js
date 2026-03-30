"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { initializeSocket, disconnectSocket } from '@/lib/socket';

const AuthContext = createContext({});
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

const getAppOrigin = () => {
  if (APP_URL) {
    return APP_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendToken, setBackendToken] = useState(null);

  // Sync with backend after Supabase auth
  const syncWithBackend = async (supabaseSession) => {
    if (!supabaseSession) return;

    try {
      // Get the Supabase access token
      const token = supabaseSession.access_token;

      // Send to backend to verify and get backend JWT
      const response = await fetch(`${API_URL}/auth/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: supabaseSession.user.email,
          supabaseId: supabaseSession.user.id,
          fullName: supabaseSession.user.user_metadata?.full_name,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setBackendToken(data.token);
        localStorage.setItem('backend_token', data.token);
        
        // Store refresh token
        if (data.refreshToken) {
          localStorage.setItem('refresh_token', data.refreshToken);
        }

        // Initialize WebSocket connection with the token
        try {
          initializeSocket(data.token);
          console.log('WebSocket initialized successfully');
        } catch (socketError) {
          console.error('WebSocket initialization failed:', socketError);
        }
      } else {
        if (response.status === 401) {
          console.warn('Backend sync failed (Unauthorized). Token may be expired.');
          setBackendToken(null);
          localStorage.removeItem('backend_token');
          localStorage.removeItem('refresh_token');
          // Optional: Trigger signOut() if strictly necessary, but warning is safer for now.
        } else {
          console.error('Backend sync failed:', response.status);
        }
      }
    } catch (error) {
      console.error('Backend sync error:', error);
    }
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      if (session) {
        syncWithBackend(session);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      if (session) {
        await syncWithBackend(session);
      } else {
        setBackendToken(null);
        localStorage.removeItem('backend_token');
        localStorage.removeItem('refresh_token');

        // Disconnect WebSocket on logout
        try {
          disconnectSocket();
          console.log('WebSocket disconnected');
        } catch (socketError) {
          console.error('WebSocket disconnect failed:', socketError);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email, password, fullName) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const signInWithOAuth = async (provider) => {
    try {
      const appOrigin = getAppOrigin();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${appOrigin}/auth/callback`,
        },
      });

      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const resetPassword = async (email) => {
    try {
      const appOrigin = getAppOrigin();
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${appOrigin}/reset-password`,
      });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const updatePassword = async (password) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        password: password
      });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  };

  const value = {
    user,
    session,
    loading,
    backendToken,
    signUp,
    signIn,
    signInWithOAuth,
    signOut,
    resetPassword,
    updatePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


