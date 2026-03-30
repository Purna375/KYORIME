"use client";
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export default function OfficerGuard({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('officerToken');
            const publicPaths = ['/login'];

            if (!token && !publicPaths.includes(pathname)) {
                router.push('/login');
                return;
            }

            if (token && publicPaths.includes(pathname)) {
                router.push('/dashboard');
                return;
            }

            setIsAuthenticated(true);
            setIsLoading(false);
        };

        checkAuth();
    }, [pathname, router]);

    useEffect(() => {
        const token = localStorage.getItem('officerToken');
        const publicPaths = ['/login'];

        if (!token || publicPaths.includes(pathname)) {
            return;
        }

        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app';
        const streamUrl = `${baseUrl}/api/placement-officer/events?token=${encodeURIComponent(token)}`;
        const eventSource = new EventSource(streamUrl);

        eventSource.addEventListener('officer-event', (event) => {
            try {
                const payload = JSON.parse(event.data);
                window.dispatchEvent(new CustomEvent('officer-realtime-event', { detail: payload }));
            } catch (error) {
                console.error('Failed to parse officer realtime event:', error);
            }
        });

        eventSource.onerror = () => {
            // EventSource automatically reconnects.
        };

        return () => {
            eventSource.close();
        };
    }, [pathname]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    <p className="text-gray-400 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
