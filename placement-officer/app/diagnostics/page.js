"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DiagnosticsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-950 text-gray-400">Redirecting...</div>
  );
}
