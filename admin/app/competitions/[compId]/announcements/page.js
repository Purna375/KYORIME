"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    IconArrowLeft,
    IconPlus,
    IconTrash,
    IconAlertCircle,
    IconSend,
    IconLoader2,
    IconMessageCircle
} from '@tabler/icons-react';
import { toast } from 'react-toastify';

const CompetitionAnnouncementsPage = () => {
    const params = useParams();
    const router = useRouter();
    const competitionId = params.compId;

    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [showCreateForm, setShowCreateForm] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        priority: 'normal',
        send_notification: true
    });

    useEffect(() => {
        fetchAnnouncements();
    }, [competitionId]);

    const fetchAnnouncements = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${competitionId}/announcements`);
            const data = await res.json();
            
            if (data.success) {
                setAnnouncements(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch announcements:', error);
            toast.error('Failed to load announcements');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        
        if (!formData.title || !formData.content) {
            toast.error('Title and content are required');
            return;
        }

        setCreating(true);
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${competitionId}/announcements`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await res.json();

            if (data.success) {
                toast.success('Announcement created successfully!');
                setShowCreateForm(false);
                setFormData({ title: '', content: '', priority: 'normal', send_notification: true });
                fetchAnnouncements();
            } else {
                toast.error(data.message || 'Failed to create announcement');
            }
        } catch (error) {
            console.error('Error creating announcement:', error);
            toast.error('Failed to create announcement');
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (announcementId) => {
        if (!confirm('Are you sure you want to delete this announcement?')) return;

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/competitions/${competitionId}/announcements/${announcementId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
                    }
                }
            );

            const data = await res.json();

            if (data.success) {
                toast.success('Announcement deleted');
                fetchAnnouncements();
            } else {
                toast.error(data.message || 'Failed to delete');
            }
        } catch (error) {
            console.error('Error deleting:', error);
            toast.error('Failed to delete announcement');
        }
    };

    const getPriorityBadge = (priority) => {
        const badges = {
            'low': { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: 'Low Priority' },
            'normal': { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30', label: 'Normal' },
            'high': { color: 'bg-orange-500/20 text-orange-400 border-orange-500/30', label: 'High Priority' },
            'urgent': { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'Urgent' }
        };
        return badges[priority] || badges.normal;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="max-w-5xl mx-auto">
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
                                <IconMessageCircle size={32} className="text-cyan-400" />
                                Announcements
                            </h1>
                            <p className="text-gray-400 mt-2">
                                Create and manage competition announcements
                            </p>
                        </div>

                        <button
                            onClick={() => setShowCreateForm(!showCreateForm)}
                            className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors"
                        >
                            <IconPlus size={18} />
                            New Announcement
                        </button>
                    </div>
                </div>

                {/* Create Form */}
                {showCreateForm && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8 bg-neutral-900 rounded-xl border border-neutral-800 p-6"
                    >
                        <h2 className="text-xl font-bold text-white mb-4">Create Announcement</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Enter announcement title"
                                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Content
                                </label>
                                <textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    placeholder="Enter announcement content"
                                    rows={5}
                                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors resize-none"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">
                                        Priority
                                    </label>
                                    <select
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                        className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
                                    >
                                        <option value="low">Low Priority</option>
                                        <option value="normal">Normal</option>
                                        <option value="high">High Priority</option>
                                        <option value="urgent">Urgent</option>
                                    </select>
                                </div>

                                <div className="flex items-end">
                                    <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.send_notification}
                                            onChange={(e) => setFormData({ ...formData, send_notification: e.target.checked })}
                                            className="w-5 h-5 rounded border-neutral-700 bg-neutral-800 text-cyan-600 focus:ring-cyan-500 focus:ring-offset-0"
                                        />
                                        <span className="text-sm">Send notifications to participants</span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="flex items-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {creating ? (
                                        <>
                                            <IconLoader2 size={18} className="animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <IconSend size={18} />
                                            Create Announcement
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateForm(false)}
                                    className="px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}

                {/* Announcements List */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <IconLoader2 size={40} className="animate-spin text-cyan-400" />
                    </div>
                ) : announcements.length === 0 ? (
                    <div className="text-center py-20 bg-neutral-900 rounded-xl border border-neutral-800">
                        <IconMessageCircle size={60} className="mx-auto mb-4 text-gray-600" />
                        <h3 className="text-xl font-semibold text-gray-400 mb-2">
                            No announcements yet
                        </h3>
                        <p className="text-gray-500 mb-6">
                            Create your first announcement to notify participants
                        </p>
                        <button
                            onClick={() => setShowCreateForm(true)}
                            className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors"
                        >
                            Create Announcement
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {announcements.map((announcement) => {
                            const priorityBadge = getPriorityBadge(announcement.priority);
                            return (
                                <motion.div
                                    key={announcement.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-neutral-900 rounded-xl border border-neutral-800 p-6 hover:border-neutral-700 transition-colors"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-lg font-bold text-white">
                                                    {announcement.title}
                                                </h3>
                                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded border ${priorityBadge.color}`}>
                                                    {priorityBadge.label}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-400">
                                                {formatDate(announcement.created_at)}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(announcement.id)}
                                            className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                            title="Delete announcement"
                                        >
                                            <IconTrash size={18} />
                                        </button>
                                    </div>
                                    <p className="text-gray-300 whitespace-pre-wrap">
                                        {announcement.content}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CompetitionAnnouncementsPage;
