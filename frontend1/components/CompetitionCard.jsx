"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    IconTrophy,
    IconUsers,
    IconCalendar,
    IconClock,
    IconCheck,
    IconX,
    IconLoader2,
    IconAlertCircle,
    IconRocket,
    IconLock,
    IconChartBar
} from '@tabler/icons-react';
import { toast } from 'react-toastify';
import { competitionAPI } from '@/lib/competitionAPI';

const CompetitionCard = ({ competition, onRegistrationChange }) => {
    const router = useRouter();
    const [isRegistering, setIsRegistering] = useState(false);
    const [localRegistrationStatus, setLocalRegistrationStatus] = useState(competition.isRegistered);

    const getStatusBadge = (status) => {
        const badges = {
            'draft': { text: 'Draft', color: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
            'registration_open': { text: 'Registration Open', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
            'registration_closed': { text: 'Registration Closed', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
            'active': { text: 'Live Now', color: 'bg-red-500/20 text-red-400 border-red-500/30 animate-pulse' },
            'completed': { text: 'Completed', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
            'results_published': { text: 'Results Out', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
        };
        return badges[status] || badges.draft;
    };

    const getTypeBadge = (type) => {
        const badges = {
            'Coding': { color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: '💻' },
            'Aptitude': { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: '🧠' },
            'Mixed': { color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', icon: '🎯' },
            'Verbal': { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: '📝' },
        };
        return badges[type] || badges.Mixed;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleRegister = async (e) => {
        e.stopPropagation();
        setIsRegistering(true);

        try {
            const result = await competitionAPI.registerForCompetition(competition.id);
            
            if (result.success) {
                toast.success(result.message || 'Successfully registered!');
                setLocalRegistrationStatus(true);
                if (onRegistrationChange) {
                    onRegistrationChange(competition.id, true);
                }
            } else {
                toast.error(result.message || 'Registration failed');
            }
        } catch (error) {
            toast.error(error.message || 'Failed to register');
            console.error('Registration error:', error);
        } finally {
            setIsRegistering(false);
        }
    };

    const handleCancelRegistration = async (e) => {
        e.stopPropagation();
        
        if (!confirm('Are you sure you want to cancel your registration?')) {
            return;
        }

        setIsRegistering(true);

        try {
            const result = await competitionAPI.cancelRegistration(competition.id);
            
            if (result.success) {
                toast.success('Registration cancelled');
                setLocalRegistrationStatus(false);
                if (onRegistrationChange) {
                    onRegistrationChange(competition.id, false);
                }
            } else {
                toast.error(result.message || 'Failed to cancel registration');
            }
        } catch (error) {
            toast.error(error.message || 'Failed to cancel registration');
            console.error('Cancel registration error:', error);
        } finally {
            setIsRegistering(false);
        }
    };

    const handleCardClick = () => {
        router.push(`/dashboard/quizes-comp/${competition.id}`);
    };

    const handleActionClick = (e) => {
        e.stopPropagation();
        
        if (competition.status === 'active' && localRegistrationStatus) {
            router.push(`/dashboard/quizes-comp/${competition.id}/start`);
        } else if (competition.status === 'completed' || competition.status === 'results_published') {
            router.push(`/dashboard/quizes-comp/${competition.id}/leaderboard`);
        } else {
            router.push(`/dashboard/quizes-comp/${competition.id}`);
        }
    };

    const statusBadge = getStatusBadge(competition.status);
    const typeBadge = getTypeBadge(competition.type);

    const isFull = competition.max_participants && competition.registeredCount >= competition.max_participants;
    const canRegister = competition.canRegister && !isFull;

    return (
        <motion.div
            className="bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-xl p-6 border border-neutral-800 hover:border-neutral-700 transition-all group cursor-pointer relative overflow-hidden"
            whileHover={{ y: -5 }}
            onClick={handleCardClick}
        >
            {/* Top gradient line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            {/* Header with badges */}
            <div className="flex justify-between items-start mb-4">
                <div className="flex gap-2 flex-wrap">
                    <span className={`px-2 py-1 rounded text-xs font-medium border ${typeBadge.color}`}>
                        {typeBadge.icon} {competition.type}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium border ${statusBadge.color}`}>
                        {statusBadge.text}
                    </span>
                    {competition.is_featured && (
                        <span className="px-2 py-1 rounded text-xs font-medium border bg-amber-500/20 text-amber-400 border-amber-500/30">
                            ⭐ Featured
                        </span>
                    )}
                </div>
            </div>

            {/* Title */}
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors line-clamp-2">
                {competition.title}
            </h3>

            {/* Description */}
            {competition.description && (
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                    {competition.description}
                </p>
            )}

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3 mb-4 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                    <IconUsers size={16} className="text-cyan-400" />
                    <span>
                        {competition.registeredCount || 0}
                        {competition.max_participants && ` / ${competition.max_participants}`} registered
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <IconCalendar size={16} className="text-cyan-400" />
                    <span>{formatDate(competition.start_date)}</span>
                </div>
            </div>

            {/* Registration status indicator */}
            {localRegistrationStatus && (
                <div className="mb-4 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-2">
                    <IconCheck size={16} className="text-green-400" />
                    <span className="text-green-400 text-sm font-medium">You're registered!</span>
                </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-2">
                {/* Main action button */}
                {competition.status === 'registration_open' && (
                    <>
                        {localRegistrationStatus ? (
                            <button
                                onClick={handleCancelRegistration}
                                disabled={isRegistering}
                                className="flex-1 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {isRegistering ? (
                                    <IconLoader2 size={16} className="animate-spin" />
                                ) : (
                                    <IconX size={16} />
                                )}
                                {isRegistering ? 'Cancelling...' : 'Cancel Registration'}
                            </button>
                        ) : canRegister ? (
                            <button
                                onClick={handleRegister}
                                disabled={isRegistering}
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium shadow-lg shadow-cyan-500/20"
                            >
                                {isRegistering ? (
                                    <IconLoader2 size={16} className="animate-spin" />
                                ) : (
                                    <IconRocket size={16} />
                                )}
                                {isRegistering ? 'Registering...' : 'Register Now'}
                            </button>
                        ) : isFull ? (
                            <button
                                disabled
                                className="flex-1 px-4 py-2 bg-neutral-800 text-gray-500 rounded-lg cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                <IconLock size={16} />
                                Registration Full
                            </button>
                        ) : (
                            <button
                                onClick={handleActionClick}
                                className="flex-1 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                            >
                                View Details
                            </button>
                        )}
                    </>
                )}

                {competition.status === 'active' && (
                    <button
                        onClick={handleActionClick}
                        disabled={!localRegistrationStatus}
                        className={`flex-1 px-4 py-2 rounded-lg transition-all flex items-center justify-center gap-2 font-medium ${
                            localRegistrationStatus
                                ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white shadow-lg shadow-green-500/20'
                                : 'bg-neutral-800 text-gray-500 cursor-not-allowed'
                        }`}
                    >
                        <IconTrophy size={16} />
                        {localRegistrationStatus ? 'Start Competition' : 'Not Registered'}
                    </button>
                )}

                {(competition.status === 'completed' || competition.status === 'results_published') && (
                    <button
                        onClick={handleActionClick}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-lg transition-all flex items-center justify-center gap-2 font-medium shadow-lg shadow-purple-500/20"
                    >
                        <IconChartBar size={16} />
                        View Leaderboard
                    </button>
                )}

                {competition.status === 'registration_closed' && (
                    <button
                        disabled
                        className="flex-1 px-4 py-2 bg-neutral-800 text-gray-500 rounded-lg cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <IconClock size={16} />
                        Starts Soon
                    </button>
                )}
            </div>
        </motion.div>
    );
};

export default CompetitionCard;
