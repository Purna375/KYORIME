"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import ProtectedRoute from "@/components/ProtectedRoute";

// Dynamically import the sidebar for better performance
const DashboardSidebar = dynamic(() => import("../../components/DashboardSidebar").then(mod => ({ default: mod.DashboardSidebar })), {
  loading: () => (
    <div className="h-screen flex-shrink-0 border-r border-gray-800 bg-gray-900 dark:border-gray-800 dark:bg-gray-900 w-64 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>
  ),
  ssr: false
});

// Loading component for the main content
const PageLoadingSkeleton = () => (
  <main className="flex-1 overflow-auto p-4">
    <div className="space-y-6">
      {/* Header skeleton */}
      <div className="bg-gradient-to-r from-neutral-800/90 to-neutral-900/90 backdrop-blur-sm text-white p-10 shadow-2xl rounded-b-3xl lg:rounded-b-[50px] border-b border-cyan-500/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center">
              <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl animate-pulse mr-4"></div>
              <div className="space-y-2">
                <div className="h-8 w-64 bg-white/10 rounded animate-pulse"></div>
                <div className="h-4 w-96 bg-white/10 rounded animate-pulse"></div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg">
                <div className="w-10 h-10 bg-gray-600 rounded-lg animate-pulse mb-3"></div>
                <div className="h-6 bg-gray-600 rounded animate-pulse mb-2"></div>
                <div className="h-4 bg-gray-600 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div className="h-8 w-64 bg-gray-700 rounded animate-pulse"></div>
          <div className="h-12 w-48 bg-cyan-500/20 rounded-lg animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-gradient-to-br from-neutral-800/80 to-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700 p-5">
              <div className="flex justify-between items-start mb-4">
                <div className="h-6 w-32 bg-gray-600 rounded animate-pulse"></div>
                <div className="h-6 w-12 bg-cyan-500/20 rounded animate-pulse"></div>
              </div>
              <div className="space-y-2 mb-3">
                <div className="h-4 w-24 bg-gray-600 rounded animate-pulse"></div>
                <div className="h-4 w-20 bg-gray-600 rounded animate-pulse"></div>
              </div>
              <div className="h-4 w-28 bg-gray-600 rounded animate-pulse"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </main>
);

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  useEffect(() => {
    // Check onboarding status when component mounts
    const checkOnboardingStatus = async () => {
      try {
        const token = localStorage.getItem('backend_token');
        if (!token) {
          setCheckingOnboarding(false);
          return;
        }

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
            // Redirect to onboarding if not completed
            router.push('/onboarding');
            return;
          }
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
      } finally {
        setCheckingOnboarding(false);
      }
    };

    checkOnboardingStatus();
  }, [router]);

  useEffect(() => {
    // Simulate loading time or wait for actual content to load
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 100); // Small delay to prevent flash

    return () => clearTimeout(timer);
  }, []);

  // Show loading while checking onboarding status
  if (checkingOnboarding) {
    return (
      <div className="flex h-screen bg-gray-900">
        <PageLoadingSkeleton />
      </div>
    );
  }
  
  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-gray-900 text-white">
        <DashboardSidebar />
        <Suspense fallback={<PageLoadingSkeleton />}>
          {isLoading ? <PageLoadingSkeleton /> : (
            <main className="flex-1 overflow-auto p-4">
              {children}
            </main>
          )}
        </Suspense>
      </div>
    </ProtectedRoute>
  );
}
