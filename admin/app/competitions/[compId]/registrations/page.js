"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    IconUsers,
    IconSearch,
    IconDownload,
    IconMail,
    IconTrash,
    IconLoader2,
    IconArrowLeft,
    IconCheck,
    IconX,
    IconBan
} from '@tabler/icons-react';
import { toast } from 'react-toastify';
import { competitionAPI } from '@/lib/competitionAPI';

const CompetitionRegistrationsPage = () => {
    const params = useParams();
    const router = useRouter();
    const competitionId = params.compId;

    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [pagination, setPagination] = useState({ total: 0, limit: 50, offset: 0 });

    useEffect(() => {
        if (competitionId) {
            fetchRegistrations();
        }
    }, [competitionId, statusFilter, searchQuery, pagination.offset]);

    const fetchRegistrations = async () => {
        setLoading(true);
        try {
            const filters = {
                status: statusFilter !== 'all' ? statusFilter : undefined,
                search: searchQuery || undefined,
                limit: pagination.limit,
                offset: pagination.offset
            };

            const result = await competitionAPI.getCompetitionRegistrations(competitionId, filters);
            
            if (result.success) {
                setRegistrations(result.data);
                setPagination(prev => ({ ...prev, total: result.pagination.total }));
            } else {
                toast.error('Failed to fetch registrations');
            }
        } catch (error) {
            console.error('Error fetching registrations:', error);
            toast.error('Failed to load registrations');
        } finally {
            setLoading(false);
        }
    };

    const exportToCSV = () => {
        const headers = ['Name', 'Email', 'College', 'Roll Number', 'Registered At', 'Status'];
        const rows = registrations.map(reg => [
            reg.user_profiles?.full_name || 'N/A',
            reg.user_profiles?.email || 'N/A',
            reg.user_profiles?.college_name || 'N/A',
            reg.user_profiles?.roll_number || 'N/A',
            new Date(reg.registered_at).toLocaleString(),
            reg.status
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `competition-registrations-${competitionId}-${Date.now()}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        toast.success('Registrations exported!');
    };

    const getStatusBadge = (status) => {
        const badges = {
            'registered': { text: 'Registered', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
            'cancelled': { text: 'Cancelled', color: 'bg-gray-500/20 text-gray-400 border-gray-500/30' },
            'participated': { text: 'Participated', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
            'disqualified': { text: 'Disqualified', color: 'bg-red-500/20 text-red-400 border-red-500/30' }
        };
        return badges[status] || badges.registered;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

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
                                <IconUsers size={32} className="text-cyan-400" />
                                Competition Registrations
                            </h1>
                            <p className="text-gray-400 mt-2">
                                {pagination.total} total registrations
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={exportToCSV}
                                disabled={registrations.length === 0}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <IconDownload size={18} />
                                Export CSV
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="mb-6 flex flex-col sm:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1 relative">
                        <IconSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name, email..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPagination(prev => ({ ...prev, offset: 0 }));
                            }}
                            className="w-full pl-10 pr-4 py-3 bg-neutral-900 border border-neutral-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                        />
                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPagination(prev => ({ ...prev, offset: 0 }));
                        }}
                        className="px-4 py-3 bg-neutral-900 border border-neutral-800 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    >
                        <option value="all">All Status</option>
                        <option value="registered">Registered</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="participated">Participated</option>
                        <option value="disqualified">Disqualified</option>
                    </select>
                </div>

                {/* Registrations Table */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <IconLoader2 size={40} className="animate-spin text-cyan-400" />
                    </div>
                ) : registrations.length === 0 ? (
                    <div className="text-center py-20 bg-neutral-900 rounded-xl border border-neutral-800">
                        <IconUsers size={60} className="mx-auto mb-4 text-gray-600" />
                        <h3 className="text-xl font-semibold text-gray-400 mb-2">
                            No registrations found
                        </h3>
                        <p className="text-gray-500">
                            {searchQuery ? 'Try adjusting your search or filters' : 'No one has registered yet'}
                        </p>
                    </div>
                ) : (
                    <div className="bg-neutral-900 rounded-xl border border-neutral-800 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-neutral-800 border-b border-neutral-700">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            Student
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            College
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            Roll Number
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            Registered At
                                        </th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-800">
                                    {registrations.map((registration) => {
                                        const statusBadge = getStatusBadge(registration.status);
                                        return (
                                            <motion.tr
                                                key={registration.id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="hover:bg-neutral-800/50 transition-colors"
                                            >
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-medium text-white">
                                                            {registration.user_profiles?.full_name || 'N/A'}
                                                        </div>
                                                        <div className="text-xs text-gray-400">
                                                            {registration.user_profiles?.email || 'N/A'}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-300">
                                                    {registration.user_profiles?.college_name || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-300">
                                                    {registration.user_profiles?.roll_number || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {formatDate(registration.registered_at)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded border ${statusBadge.color}`}>
                                                        {statusBadge.text}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {pagination.total > pagination.limit && (
                            <div className="px-6 py-4 border-t border-neutral-800 flex items-center justify-between">
                                <p className="text-sm text-gray-400">
                                    Showing {pagination.offset + 1} to {Math.min(pagination.offset + pagination.limit, pagination.total)} of {pagination.total} registrations
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setPagination(prev => ({ ...prev, offset: Math.max(0, prev.offset - prev.limit) }))}
                                        disabled={pagination.offset === 0}
                                        className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => setPagination(prev => ({ ...prev, offset: prev.offset + prev.limit }))}
                                        disabled={pagination.offset + pagination.limit >= pagination.total}
                                        className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CompetitionRegistrationsPage;
