"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    IconArrowLeft,
    IconTrophy,
    IconUpload,
    IconDownload,
    IconLoader2,
    IconCheck,
    IconAlertCircle
} from '@tabler/icons-react';
import { toast } from 'react-toastify';

const CompetitionResultsPage = () => {
    const params = useParams();
    const router = useRouter();
    const competitionId = params.compId;

    const [registrations, setRegistrations] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [competition, setCompetition] = useState(null);

    useEffect(() => {
        fetchData();
    }, [competitionId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch competition details
            const compRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${competitionId}`);
            const compData = await compRes.json();
            if (compData.success) {
                setCompetition(compData.data);
            }

            // Fetch registrations
            const regRes = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${competitionId}/admin/registrations?status=registered&limit=1000`,
                {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                    }
                }
            );
            const regData = await regRes.json();
            
            if (regData.success) {
                // Initialize results array with registered users
                const initialResults = regData.data.map(reg => ({
                    user_id: reg.user_id,
                    name: reg.user_profiles?.full_name || 'N/A',
                    email: reg.user_profiles?.email || 'N/A',
                    score: 0,
                    rank: null,
                    time_taken: null
                }));
                setRegistrations(regData.data);
                setResults(initialResults);
            }

            // Fetch existing results if any
            const resultsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${competitionId}/leaderboard`);
            const resultsData = await resultsRes.json();
            
            if (resultsData.success && resultsData.data.length > 0) {
                // Merge existing results with registrations
                const existingResultsMap = new Map(resultsData.data.map(r => [r.user_id, r]));
                const updatedResults = initialResults.map(result => {
                    const existing = existingResultsMap.get(result.user_id);
                    if (existing) {
                        return {
                            ...result,
                            score: existing.score || 0,
                            rank: existing.rank,
                            time_taken: existing.time_taken
                        };
                    }
                    return result;
                });
                setResults(updatedResults);
            }

        } catch (error) {
            console.error('Failed to fetch data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleScoreChange = (userId, score) => {
        setResults(prev => prev.map(r => 
            r.user_id === userId ? { ...r, score: parseFloat(score) || 0 } : r
        ));
    };

    const handleTimeChange = (userId, time) => {
        setResults(prev => prev.map(r => 
            r.user_id === userId ? { ...r, time_taken: parseInt(time) || null } : r
        ));
    };

    const autoCalculateRanks = () => {
        const sortedResults = [...results].sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.time_taken && b.time_taken) return a.time_taken - b.time_taken;
            return 0;
        });

        const rankedResults = sortedResults.map((result, index) => ({
            ...result,
            rank: index + 1
        }));

        // Merge back in original order
        const rankedMap = new Map(rankedResults.map(r => [r.user_id, r.rank]));
        setResults(prev => prev.map(r => ({
            ...r,
            rank: rankedMap.get(r.user_id)
        })));

        toast.success('Ranks calculated automatically');
    };

    const handleSubmit = async () => {
        if (!confirm('Are you sure you want to submit these results? Participants will be notified.')) {
            return;
        }

        // Validate that at least some results have scores
        const hasScores = results.some(r => r.score > 0);
        if (!hasScores) {
            toast.error('Please enter at least one score before submitting');
            return;
        }

        setSubmitting(true);
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${competitionId}/results`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                    },
                    body: JSON.stringify({
                        results: results.map(r => ({
                            user_id: r.user_id,
                            score: r.score,
                            rank: r.rank,
                            time_taken: r.time_taken,
                            details: {}
                        }))
                    })
                }
            );

            const data = await res.json();

            if (data.success) {
                toast.success(`Results submitted successfully! ${data.data.inserted} entries processed.`);
                router.push(`/competitions/${competitionId}`);
            } else {
                toast.error(data.message || 'Failed to submit results');
            }
        } catch (error) {
            console.error('Error submitting results:', error);
            toast.error('Failed to submit results');
        } finally {
            setSubmitting(false);
        }
    };

    const exportCSVTemplate = () => {
        const headers = ['User ID', 'Name', 'Email', 'Score', 'Rank', 'Time Taken (seconds)'];
        const rows = results.map(r => [
            r.user_id,
            r.name,
            r.email,
            r.score,
            r.rank || '',
            r.time_taken || ''
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `competition-results-${competitionId}-${Date.now()}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        toast.success('CSV template exported!');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <IconLoader2 size={40} className="animate-spin text-cyan-400" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
                    >
                        <IconArrowLeft size={20} />
                        Back to Competition
                    </button>

                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                                <IconTrophy size={32} className="text-yellow-400" />
                                Submit Results
                            </h1>
                            <p className="text-gray-400 mt-2">
                                {competition?.title || 'Competition'} - {results.length} participants
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={exportCSVTemplate}
                                className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors"
                            >
                                <IconDownload size={18} />
                                Export Template
                            </button>
                            <button
                                onClick={autoCalculateRanks}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                            >
                                <IconCheck size={18} />
                                Auto Calculate Ranks
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? (
                                    <>
                                        <IconLoader2 size={18} className="animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <IconUpload size={18} />
                                        Submit Results
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Results Table */}
                <div className="bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-neutral-800 border-b border-neutral-700">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        Participant
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        Email
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        Score
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        Rank
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                        Time (seconds)
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800">
                                {results.map((result, index) => (
                                    <motion.tr
                                        key={result.user_id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: index * 0.02 }}
                                        className="hover:bg-neutral-800/50 transition-colors"
                                    >
                                        <td className="px-6 py-4 text-sm font-medium text-white">
                                            {result.name}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-400">
                                            {result.email}
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="number"
                                                value={result.score}
                                                onChange={(e) => handleScoreChange(result.user_id, e.target.value)}
                                                step="0.01"
                                                min="0"
                                                className="w-24 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded text-white focus:outline-none focus:border-cyan-500 text-sm"
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="number"
                                                value={result.rank || ''}
                                                readOnly
                                                placeholder="Auto"
                                                className="w-20 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded text-white text-sm cursor-not-allowed opacity-70"
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <input
                                                type="number"
                                                value={result.time_taken || ''}
                                                onChange={(e) => handleTimeChange(result.user_id, e.target.value)}
                                                placeholder="Optional"
                                                min="0"
                                                className="w-28 px-3 py-2 bg-neutral-800 border border-neutral-700 rounded text-white focus:outline-none focus:border-cyan-500 text-sm"
                                            />
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Info Box */}
                <div className="mt-6 flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                    <IconAlertCircle size={20} className="text-blue-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-300">
                        <p className="font-semibold mb-1">Instructions:</p>
                        <ul className="list-disc list-inside space-y-1 text-blue-200">
                            <li>Enter scores for each participant</li>
                            <li>Click "Auto Calculate Ranks" to rank based on score (higher is better) and time (lower is better)</li>
                            <li>Time taken is optional - used as tiebreaker if scores are equal</li>
                            <li>Click "Submit Results" when ready - participants will receive notifications</li>
                            <li>You can re-submit results to update them</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompetitionResultsPage;
