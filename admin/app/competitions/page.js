"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    IconSparkles,
    IconPlus,
    IconTrophy,
    IconBrain,
    IconCode,
    IconChartBar,
    IconUsers,
    IconTrash,
    IconPlayerStop,
    IconLoader2
} from '@tabler/icons-react';
import { competitionAPI } from '@/lib/competitionAPI';
import { toast } from 'react-toastify';

export default function CompetitionsPage() {

    const router = useRouter();
    const [competitions, setCompetitions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchCompetitions();
        const handleFocus = () => fetchCompetitions();
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchCompetitions();
            }
        };
        const handleRealtimeEvent = () => fetchCompetitions();

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('admin-realtime-event', handleRealtimeEvent);

        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('admin-realtime-event', handleRealtimeEvent);
        };
    }, []);

    const fetchCompetitions = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions`, {
                credentials: 'include',
                cache: 'no-store'
            });
            const data = await res.json();
            if (data.success) {
                setCompetitions(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch competitions", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCompetition = async (competitionId, status, e) => {
        e.stopPropagation(); // Prevent card click
        
        if (status === 'active') {
            toast.error('Cannot delete an active competition. Please end it first.');
            return;
        }

        if (!confirm('Are you sure you want to delete this competition? This action cannot be undone.')) {
            return;
        }

        setActionLoading(competitionId + '-delete');
        try {
            const result = await competitionAPI.deleteCompetition(competitionId);
            if (result.success) {
                toast.success('Competition deleted successfully');
                fetchCompetitions(); // Refresh list
            } else {
                toast.error(result.message || 'Failed to delete competition');
            }
        } catch (error) {
            console.error('Error deleting competition:', error);
            toast.error(error.message || 'Failed to delete competition');
        } finally {
            setActionLoading(null);
        }
    };

    const handleEndCompetition = async (competitionId, status, e) => {
        e.stopPropagation(); // Prevent card click
        
        if (status !== 'active') {
            toast.error('Only active competitions can be ended');
            return;
        }

        if (!confirm('Are you sure you want to end this competition? Results will be calculated immediately.')) {
            return;
        }

        setActionLoading(competitionId + '-end');
        try {
            const result = await competitionAPI.endCompetition(competitionId);
            if (result.success) {
                toast.success('Competition ended successfully');
                fetchCompetitions(); // Refresh list
            } else {
                toast.error(result.message || 'Failed to end competition');
            }
        } catch (error) {
            console.error('Error ending competition:', error);
            toast.error(error.message || 'Failed to end competition');
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Competitions</h1>
                    <p className="text-gray-400 mt-2">Manage and create new challenges for students.</p>
                </div>
                <div className="flex gap-3">
                    <Link href="/competitions/create">
                        <button
                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg transition-all shadow-lg shadow-violet-500/20"
                        >
                            <IconSparkles size={18} />
                            <span>Generate Competition</span>
                        </button>
                    </Link>
                </div>
            </div>

            {/* Competitions List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="text-gray-400 col-span-full text-center py-10">Loading competitions...</div>
                ) : competitions.length === 0 ? (
                    <div className="text-gray-400 col-span-full text-center py-10">No competitions found. Create one to get started!</div>
                ) : (
                    competitions.map((comp) => (
                        <motion.div
                            key={comp.id || comp._id}
                            className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-neutral-700 transition-colors group"
                            whileHover={{ y: -5 }}
                        >
                            <div 
                                className="cursor-pointer"
                                onClick={() => router.push(`/competitions/${comp.id || comp._id}`)}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${comp.type === 'Coding' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                                        comp.type === 'Aptitude' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                                            'bg-green-500/10 text-green-400 border border-green-500/20'
                                        }`}>
                                        {comp.type}
                                    </span>
                                    <span className={`text-xs ${comp.status === 'active' ? 'text-green-400' : 'text-gray-400'}`}>
                                        {comp.status?.charAt(0).toUpperCase() + comp.status?.slice(1) || 'Upcoming'}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-violet-400 transition-colors">{comp.title}</h3>
                                <div className="flex items-center gap-4 text-sm text-gray-500 mt-4 pt-4 border-t border-neutral-800">
                                    <div className="flex items-center gap-1">
                                        <IconUsers size={16} />
                                        <span>{comp.participants || 0} Participants</span>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="flex gap-2 mt-4 pt-4 border-t border-neutral-800">
                                {comp.status === 'active' && (
                                    <button
                                        onClick={(e) => handleEndCompetition(comp.id || comp._id, comp.status, e)}
                                        disabled={actionLoading === (comp.id || comp._id) + '-end'}
                                        className="flex items-center gap-2 px-3 py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                                    >
                                        {actionLoading === (comp.id || comp._id) + '-end' ? (
                                            <IconLoader2 size={14} className="animate-spin" />
                                        ) : (
                                            <IconPlayerStop size={14} />
                                        )}
                                        End Competition
                                    </button>
                                )}
                                {comp.status !== 'active' && (
                                    <button
                                        onClick={(e) => handleDeleteCompetition(comp.id || comp._id, comp.status, e)}
                                        disabled={actionLoading === (comp.id || comp._id) + '-delete'}
                                        className="flex items-center gap-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                                    >
                                        {actionLoading === (comp.id || comp._id) + '-delete' ? (
                                            <IconLoader2 size={14} className="animate-spin" />
                                        ) : (
                                            <IconTrash size={14} />
                                        )}
                                        Delete
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    )))}
            </div>
        </div>
    );
}
