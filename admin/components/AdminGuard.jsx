"use client";
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Sidebar from "./Sidebar";

export default function AdminGuard({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const [loading, setLoading] = useState(true);
    const [isClient, setIsClient] = useState(false);

    const isLoginPage = pathname === '/login';

    // Ensure client-side only
    useEffect(() => {
        setIsClient(true);
    }, []);

    useEffect(() => {
        if (!isClient) return; // Wait for client-side hydration

        const checkAuth = () => {
            const token = localStorage.getItem('adminToken');

            // Only redirect if not authenticated AND not already on login page
            if (!token && !isLoginPage) {
                router.replace('/login'); // Use replace instead of push to avoid history stack issues
                return;
            }

            setLoading(false);
        };

        checkAuth();
    }, [pathname, isClient]); // isLoginPage is derived from pathname, no need to include it

    useEffect(() => {
        if (!isClient || isLoginPage) return;

        const token = localStorage.getItem('adminToken');
        if (!token) return;

        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app';
        const streamUrl = `${baseUrl}/api/admin/events?token=${encodeURIComponent(token)}`;
        const eventSource = new EventSource(streamUrl);

        const dispatchRealtimeEvent = (eventPayload) => {
            window.dispatchEvent(new CustomEvent('admin-realtime-event', { detail: eventPayload }));
        };

        eventSource.addEventListener('admin-event', (event) => {
            try {
                dispatchRealtimeEvent(JSON.parse(event.data));
            } catch (error) {
                console.error('Failed to parse admin realtime event:', error);
            }
        });

        eventSource.onerror = () => {
            // EventSource reconnects automatically.
        };

        return () => {
            eventSource.close();
        };
    }, [isClient, isLoginPage, pathname]);

    if (loading) {
        return <div className="min-h-screen bg-black flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
        </div>;
    }

    if (isLoginPage) {
        return <>{children}</>;
    }

    return (
        <div className="flex bg-black w-full min-h-screen">
            <Sidebar />
            <main className="flex-1 w-full h-screen overflow-y-auto bg-black p-4 md:p-8">
                {children}
            </main>
        </div>
    );
}
