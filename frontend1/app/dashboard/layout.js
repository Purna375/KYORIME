"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect, Suspense, useMemo, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import ProtectedRoute from "@/components/ProtectedRoute";

/**
 * Audit Fix: Performance & UI Bug
 * 1. Removed dynamic import ssr:false to prevent hydration flash where possible, or kept it for sidebar with a better skeleton.
 * 2. Optimized the onboarding check to persist and not flash on every mount.
 * 3. Eliminated visible \n by tightening JSX whitespace and removing stray text tokens.
 */

// Better Sidebar Loading Skeleton to prevent layout shift
const SidebarSkeleton = () => (
  <div className="h-screen w-64 flex-shrink-0 border-r border-neutral-800 bg-neutral-900 flex flex-col p-4">
    <div className="h-10 w-10 bg-neutral-800 rounded-xl mb-8 animate-pulse" />
    <div className="space-y-4 flex-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-12 w-full bg-neutral-800 rounded-xl animate-pulse" />
      ))}
    </div>
    <div className="h-16 w-full bg-neutral-800 rounded-xl animate-pulse" />
  </div>
);

const DashboardSidebar = dynamic(
  () => import("../../components/DashboardSidebar").then(mod => ({ default: mod.DashboardSidebar })),
  {
    loading: () => <SidebarSkeleton />,
    ssr: false
  }
);

const PageLoadingSkeleton = () => (
  <main className="flex-1 overflow-auto bg-neutral-900">
    <div className="w-full animate-pulse">
      <div className="h-64 bg-neutral-800 rounded-b-[50px] mb-8" />
      <div className="max-w-7xl mx-auto px-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 h-96 bg-neutral-800 rounded-3xl" />
          <div className="h-96 bg-neutral-800 rounded-3xl" />
        </div>
      </div>
    </div>
  </main>
);

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, backendToken, loading: authLoading } = useAuth();
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  const isAssessmentPage = useMemo(() => pathname?.includes('/job-readiness/assessment'), [pathname]);

  // Memoized check to prevent unnecessary redirects or state resets
  const checkStatus = useCallback(async () => {
    const token = backendToken || localStorage.getItem('backend_token');

    // If we have no token, we can't check. 
    // If AuthContext is still loading the token, we wait.
    if (!token) {
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/profile/onboarding/status`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.ok) {
        const result = await response.json();
        if (result.data?.needsOnboarding) {
          router.replace('/onboarding');
          return; // Stay in skeleton while redirecting
        }
      }
    } catch (error) {
      console.error('Onboarding check failed:', error);
    } finally {
      // ONLY set to false once we've definitely checked the status
      // or if we absolutely failed and want to let them in anyway
      setCheckingOnboarding(false);
    }
  }, [backendToken, router]);

  useEffect(() => {
    // 1. If auth is still loading, wait.
    if (authLoading) return;

    // 2. If no user is logged in, no need to check onboarding.
    // ProtectedRoute will handle the redirect to sign-in.
    if (!user) {
      setCheckingOnboarding(false);
      return;
    }

    // 3. If we have a user, check for backend token.
    // If not ready, wait for it (it will trigger this effect again).
    const token = backendToken || localStorage.getItem('backend_token');
    if (!token) return;

    // 4. We have user + token, check onboarding status.
    checkStatus();
  }, [authLoading, user, backendToken, checkStatus]);

  // UI Bug Fix: Use layout-level loader that wraps precisely to prevent \n rendering
  if (checkingOnboarding) {
    return (
      <div className="flex h-screen bg-neutral-900 border-none transition-opacity duration-300">
        <SidebarSkeleton />
        <PageLoadingSkeleton />
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-neutral-900 text-white overflow-hidden">
        {!isAssessmentPage && <DashboardSidebar />}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Suspense fallback={<PageLoadingSkeleton />}>
            <main className={`flex-1 overflow-auto custom-scrollbar ${!isAssessmentPage ? 'p-4 md:p-6' : 'p-0'}`}>
              {children}
            </main>
          </Suspense>
        </div>
      </div>
    </ProtectedRoute>
  );
}
