"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function AuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState('Completing sign in...');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the session from the URL hash
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Error getting session:', error);
          router.push('/sign-in?error=auth_failed');
          return;
        }

        if (data.session) {
          // Wait a moment for backend sync
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Check onboarding status
          setStatus('Checking your profile...');
          const token = localStorage.getItem('backend_token');
          
          if (!token) {
            // If no backend token yet, wait and redirect to dashboard (will handle there)
            await new Promise(resolve => setTimeout(resolve, 1000));
            router.push('/dashboard');
            return;
          }

          try {
            const response = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/profile/onboarding/status`,
              {
                headers: {
                  'Authorization': `Bearer ${token}`
                }
              }
            );

            if (response.ok) {
              const data = await response.json();
              const { needsOnboarding } = data.data;

              if (needsOnboarding) {
                setStatus('Setting up your profile...');
                router.push('/onboarding');
              } else {
                setStatus('Loading dashboard...');
                router.push('/dashboard');
              }
            } else {
              // If check fails, go to dashboard (will handle there)
              router.push('/dashboard');
            }
          } catch (err) {
            console.error('Error checking onboarding status:', err);
            // On error, go to dashboard
            router.push('/dashboard');
          }
        } else {
          // No session found
          router.push('/sign-in');
        }
      } catch (err) {
        console.error('Callback error:', err);
        router.push('/sign-in?error=auth_failed');
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-purple-900 to-neutral-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-white text-lg">{status}</p>
      </div>
    </div>
  );
}

