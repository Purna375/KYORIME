"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconBell, IconCheck, IconLoader2 } from '@tabler/icons-react';
import { competitionAPI } from '@/lib/competitionAPI';
import { useRouter } from 'next/navigation';

const OPEN_POLL_INTERVAL_MS = 5000;
const CLOSED_POLL_INTERVAL_MS = 15000;

const NotificationBell = () => {
    const router = useRouter();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchNotifications();
    }, []);

    useEffect(() => {
        // Faster polling while the panel is open, lighter while closed.
        const intervalMs = isOpen ? OPEN_POLL_INTERVAL_MS : CLOSED_POLL_INTERVAL_MS;
        const interval = setInterval(fetchNotifications, intervalMs);
        return () => clearInterval(interval);
    }, [isOpen]);

    useEffect(() => {
        // Refresh immediately when tab becomes active/visible.
        const handleFocus = () => fetchNotifications();
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchNotifications();
            }
        };

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, []);

    const fetchNotifications = async () => {
        try {
            const result = await competitionAPI.getNotifications(false, 10);
            if (result.success) {
                setNotifications(result.data.notifications);
                setUnreadCount(result.data.unreadCount);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            await competitionAPI.markNotificationAsRead(notificationId);
            setNotifications(prev => 
                prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const markAllAsRead = async () => {
        setLoading(true);
        try {
            await competitionAPI.markAllNotificationsAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleNotificationClick = (notification) => {
        markAsRead(notification.id);
        if (notification.competition_id) {
            router.push(`/dashboard/quizes-comp/${notification.competition_id}`);
        }
        setIsOpen(false);
    };

    const getNotificationIcon = (type) => {
        const icons = {
            'registration_confirmed': '✅',
            'competition_reminder_24h': '⏰',
            'competition_reminder_1h': '⏰',
            'competition_live': '🔴',
            'competition_ending_soon': '⚡',
            'results_published': '🏆',
            'admin_announcement': '📢',
            'registration_cancelled': '❌',
            'disqualified': '⚠️',
            'winner_announcement': '🎉'
        };
        return icons[type] || '🔔';
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays}d ago`;
    };

    const togglePanel = () => {
        const nextOpen = !isOpen;
        setIsOpen(nextOpen);
        if (nextOpen) {
            // Pull fresh notifications as soon as dropdown opens.
            fetchNotifications();
        }
    };

    return (
        <div className="relative">
            {/* Bell Icon */}
            <button
                onClick={togglePanel}
                className="relative p-2 rounded-full hover:bg-neutral-800 transition-colors"
            >
                <IconBell size={22} className="text-gray-300" />
                {unreadCount > 0 && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-medium"
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                )}
            </button>

            {/* Notifications Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <div
                            className="fixed inset-0 z-40"
                            onClick={() => setIsOpen(false)}
                        />

                        {/* Dropdown */}
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className="absolute right-0 mt-2 w-96 bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl z-50 overflow-hidden"
                        >
                            {/* Header */}
                            <div className="p-4 border-b border-neutral-800 flex justify-between items-center">
                                <h3 className="text-white font-semibold">Notifications</h3>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        disabled={loading}
                                        className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors disabled:opacity-50 flex items-center gap-1"
                                    >
                                        {loading ? (
                                            <IconLoader2 size={14} className="animate-spin" />
                                        ) : (
                                            <IconCheck size={14} />
                                        )}
                                        Mark all read
                                    </button>
                                )}
                            </div>

                            {/* Notifications List */}
                            <div className="max-h-[400px] overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-8 text-center text-gray-500">
                                        <IconBell size={40} className="mx-auto mb-2 opacity-50" />
                                        <p>No notifications yet</p>
                                    </div>
                                ) : (
                                    notifications.map((notification) => (
                                        <motion.div
                                            key={notification.id}
                                            onClick={() => handleNotificationClick(notification)}
                                            whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}
                                            className={`p-4 border-b border-neutral-800 cursor-pointer transition-colors ${
                                                !notification.is_read ? 'bg-cyan-500/5' : ''
                                            }`}
                                        >
                                            <div className="flex gap-3">
                                                <div className="text-2xl mt-1">
                                                    {getNotificationIcon(notification.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2 mb-1">
                                                        <p className={`font-medium text-sm ${
                                                            !notification.is_read ? 'text-white' : 'text-gray-300'
                                                        }`}>
                                                            {notification.title}
                                                        </p>
                                                        {!notification.is_read && (
                                                            <div className="w-2 h-2 bg-cyan-500 rounded-full flex-shrink-0 mt-1" />
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-gray-400 line-clamp-2 mb-2">
                                                        {notification.message}
                                                    </p>
                                                    <p className="text-xs text-gray-600">
                                                        {formatTime(notification.created_at)}
                                                    </p>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>

                            {/* Footer */}
                            {notifications.length > 0 && (
                                <div className="p-3 border-t border-neutral-800 text-center">
                                    <button
                                        onClick={() => {
                                            router.push('/dashboard/notifications');
                                            setIsOpen(false);
                                        }}
                                        className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                                    >
                                        View all notifications
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationBell;
