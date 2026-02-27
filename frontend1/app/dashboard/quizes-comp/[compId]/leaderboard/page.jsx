"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    IconArrowLeft,
    IconTrophy,
    IconMedal,
    IconLoader2,
    IconClock,
    IconStar,
    IconAward,
    IconChartBar
} from '@tabler/icons-react';
import { toast } from 'react-toastify';
import { competitionAPI } from '@/lib/competitionAPI';

const CompetitionLeaderboardPage = () => {
    const params = useParams();
    const router = useRouter();
    const competitionId = params.compId;

    const [leaderboard, setLeaderboard] = useState([]);
    const [competition, setCompetition] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userRank, setUserRank] = useState(null);

    useEffect(() => {
        fetchData();
    }, [competitionId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch competition details
            const compResult = await competitionAPI.getCompetitionById(competitionId);
            if (compResult.success) {
                setCompetition(compResult.data);
            }

            // Fetch leaderboard
            const leaderboardResult = await competitionAPI.getLeaderboard(competitionId);
            if (leaderboardResult.success) {
                setLeaderboard(leaderboardResult.data);
                
                // Find user's rank if they're in the leaderboard
                const userId = localStorage.getItem('user_id');
                const userEntry = leaderboardResult.data.find(entry => entry.user_id === userId);
                if (userEntry) {
                    setUserRank(userEntry.rank);
                }
            }
        } catch (error) {
            console.error('Failed to fetch leaderboard:', error);
            toast.error('Failed to load leaderboard');
        } finally {
            setLoading(false);
        }
    };

    const getRankIcon = (rank) => {
        if (rank === 1) return <IconTrophy size={24} className="text-yellow-400" />;
        if (rank === 2) return <IconMedal size={24} className="text-gray-400" />;
        if (rank === 3) return <IconMedal size={24} className="text-orange-400" />;
        return <IconAward size={20} className="text-gray-500" />;
    };

    const getRankBadgeColor = (rank) => {
        if (rank === 1) return 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg shadow-yellow-500/50';
        if (rank === 2) return 'bg-gradient-to-r from-gray-400 to-gray-500 text-white shadow-lg shadow-gray-500/50';
        if (rank === 3) return 'bg-gradient-to-r from-orange-400 to-red-500 text-white shadow-lg shadow-orange-500/50';
        return 'bg-neutral-800 text-gray-400';
    };

    const formatTime = (seconds) => {
        if (!seconds) return 'N/A';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}m ${secs}s`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-neutral-900 to-neutral-950 flex items-center justify-center">
                <IconLoader2 size={40} className="animate-spin text-cyan-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-neutral-900 to-neutral-950 pb-16">
            {/* Header */}
            <div className="bg-gradient-to-r from-neutral-800/90 to-neutral-900/90 backdrop-blur-sm text-white p-10 shadow-2xl border-b border-cyan-500/30">
                <div className="max-w-6xl mx-auto">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
                    >
                        <IconArrowLeft size={20} />
                        Back
                    </button>

                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-4 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl shadow-lg">
                            <IconTrophy size={48} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent">
                                Leaderboard
                            </h1>
                            <p className="text-xl text-gray-300 mt-1">
                                {competition?.title || 'Competition Results'}
                            </p>
                        </div>
                    </div>

                    {userRank && (
                        <div className="mt-6 flex items-center gap-4 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                            <IconStar size={24} className="text-cyan-400" />
                            <div>
                                <p className="text-sm text-cyan-300 font-semibold">Your Rank</p>
                                <p className="text-2xl font-bold text-white">#{userRank}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                {/* Top 3 Podium */}
                {leaderboard.length >= 3 && (
                    <div className="mb-12 grid grid-cols-3 gap-4 items-end">
                        {/* 2nd Place */}
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border-2 border-gray-500 text-center h-48 flex flex-col justify-between"
                        >
                            <div className="flex justify-center mb-2">
                                <IconMedal size={40} className="text-gray-400" />
                            </div>
                            <div>
                                <p className="text-gray-400 text-sm font-semibold mb-1">2nd Place</p>
                                <p className="text-white font-bold text-lg truncate">
                                    {leaderboard[1]?.user_profiles?.full_name}
                                </p>
                                <p className="text-3xl font-black text-gray-400 mt-2">{leaderboard[1]?.score}</p>
                            </div>
                        </motion.div>

                        {/* 1st Place */}
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-gradient-to-br from-yellow-600 to-orange-700 rounded-2xl p-8 border-2 border-yellow-400 text-center h-64 flex flex-col justify-between shadow-2xl shadow-yellow-500/30"
                        >
                            <div className="flex justify-center mb-3">
                                <IconTrophy size={56} className="text-yellow-200" />
                            </div>
                            <div>
                                <p className="text-yellow-200 text-sm font-semibold mb-1">Champion</p>
                                <p className="text-white font-bold text-xl truncate">
                                    {leaderboard[0]?.user_profiles?.full_name}
                                </p>
                                <p className="text-5xl font-black text-white mt-3">{leaderboard[0]?.score}</p>
                            </div>
                        </motion.div>

                        {/* 3rd Place */}
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-gradient-to-br from-orange-800 to-red-900 rounded-2xl p-6 border-2 border-orange-500 text-center h-40 flex flex-col justify-between"
                        >
                            <div className="flex justify-center mb-2">
                                <IconMedal size={36} className="text-orange-400" />
                            </div>
                            <div>
                                <p className="text-orange-300 text-sm font-semibold mb-1">3rd Place</p>
                                <p className="text-white font-bold text-lg truncate">
                                    {leaderboard[2]?.user_profiles?.full_name}
                                </p>
                                <p className="text-3xl font-black text-orange-400 mt-2">{leaderboard[2]?.score}</p>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Full Leaderboard Table */}
                {leaderboard.length === 0 ? (
                    <div className="text-center py-20 bg-neutral-900 rounded-xl border border-neutral-800">
                        <IconChartBar size={60} className="mx-auto mb-4 text-gray-600" />
                        <h3 className="text-xl font-semibold text-gray-400 mb-2">
                            No results yet
                        </h3>
                        <p className="text-gray-500">
                            Results will appear here once the competition is completed
                        </p>
                    </div>
                ) : (
                    <div className="bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-neutral-800 border-b border-neutral-700">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            Rank
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            Participant
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            College
                                        </th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            Score
                                        </th>
                                        <th className="px-6 py-4 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            Time
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-800">
                                    {leaderboard.map((entry, index) => {
                                        const isCurrentUser = entry.user_id === localStorage.getItem('user_id');
                                        return (
                                            <motion.tr
                                                key={entry.user_id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className={`transition-colors ${isCurrentUser ? 'bg-cyan-500/10 border-l-4 border-cyan-500' : 'hover:bg-neutral-800/50'}`}
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {getRankIcon(entry.rank)}
                                                        <span className={`text-lg font-bold px-3 py-1 rounded-lg ${getRankBadgeColor(entry.rank)}`}>
                                                            #{entry.rank}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-bold text-white flex items-center gap-2">
                                                            {entry.user_profiles?.full_name || 'N/A'}
                                                            {isCurrentUser && (
                                                                <span className="text-xs px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded">You</span>
                                                            )}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {entry.user_profiles?.roll_number || 'N/A'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {entry.user_profiles?.college_name || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className="text-2xl font-bold text-white">{entry.score}</span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="flex items-center justify-center gap-1 text-sm text-gray-400">
                                                        <IconClock size={16} />
                                                        {formatTime(entry.time_taken)}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CompetitionLeaderboardPage;
