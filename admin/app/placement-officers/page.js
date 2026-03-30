"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    IconPlus,
    IconTrash,
    IconEdit,
    IconKey,
    IconMail,
    IconUser,
    IconBuilding,
    IconCopy,
    IconCheck
} from '@tabler/icons-react';

export default function PlacementOfficersPage() {
    const [officers, setOfficers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showCredentialsModal, setShowCredentialsModal] = useState(false);
    const [newOfficer, setNewOfficer] = useState({
        name: '',
        email: '',
        college: '',
        department: ''
    });
    const [generatedCredentials, setGeneratedCredentials] = useState(null);
    const [copiedField, setCopiedField] = useState(null);

    useEffect(() => {
        fetchOfficers();
        const handleFocus = () => fetchOfficers();
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchOfficers();
            }
        };
        const handleRealtimeEvent = () => fetchOfficers();

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('admin-realtime-event', handleRealtimeEvent);

        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('admin-realtime-event', handleRealtimeEvent);
        };
    }, []);

    const fetchOfficers = async () => {
        const token = localStorage.getItem('adminToken');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/placement-officers`, {
                headers: { 'Authorization': `Bearer ${token}` },
                cache: 'no-store'
            });
            const data = await res.json();
            if (data.success) {
                setOfficers(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch officers", error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddOfficer = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('adminToken');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/placement-officers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newOfficer)
            });

            const data = await res.json();

            if (data.success) {
                setGeneratedCredentials(data.data.credentials);
                setShowCredentialsModal(true);
                setShowAddModal(false);
                setNewOfficer({ name: '', email: '', college: '', department: '' });
                fetchOfficers();
            } else {
                alert(data.message || 'Failed to add placement officer');
            }
        } catch (error) {
            console.error('Error adding officer:', error);
            alert('Error adding placement officer');
        }
    };

    const handleDeleteOfficer = async (officerId) => {
        if (!confirm('Are you sure you want to delete this placement officer?')) {
            return;
        }

        const token = localStorage.getItem('adminToken');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/placement-officers/${officerId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();

            if (data.success) {
                setOfficers(officers.filter(o => o.id !== officerId && o._id !== officerId));
                alert('Placement officer deleted successfully');
            } else {
                alert(data.message || 'Failed to delete officer');
            }
        } catch (error) {
            console.error('Error deleting officer:', error);
            alert('Error deleting placement officer');
        }
    };

    const handleResetPassword = async (officerId) => {
        if (!confirm('Are you sure you want to reset the password for this officer?')) {
            return;
        }

        const token = localStorage.getItem('adminToken');

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/placement-officers/${officerId}/reset-password`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();

            if (data.success) {
                setGeneratedCredentials(data.data.credentials);
                setShowCredentialsModal(true);
            } else {
                alert(data.message || 'Failed to reset password');
            }
        } catch (error) {
            console.error('Error resetting password:', error);
            alert('Error resetting password');
        }
    };

    const copyToClipboard = (text, field) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Placement Officers
                    </h1>
                    <p className="text-gray-400 mt-2">Manage placement officer accounts and credentials</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-lg transition-all shadow-lg shadow-violet-500/20 cursor-pointer"
                >
                    <IconPlus size={18} />
                    Add Placement Officer
                </button>
            </div>

            {/* Officers Table */}
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="text-center text-gray-400 py-12">Loading placement officers...</div>
                ) : officers.length === 0 ? (
                    <div className="text-center text-gray-400 py-12">No placement officers found. Add one to get started!</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-neutral-800">
                                <tr>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Name</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Email</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">College</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Department</th>
                                    <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Created</th>
                                    <th className="text-right py-4 px-6 text-sm font-medium text-gray-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {officers.map((officer, idx) => (
                                    <tr key={officer.id || officer._id || idx} className="border-t border-neutral-800 hover:bg-neutral-800/50 transition-colors">
                                        <td className="py-4 px-6 text-white">{officer.name}</td>
                                        <td className="py-4 px-6 text-gray-400">{officer.email}</td>
                                        <td className="py-4 px-6 text-gray-400">{officer.college || 'N/A'}</td>
                                        <td className="py-4 px-6 text-gray-400">{officer.department || 'N/A'}</td>
                                        <td className="py-4 px-6 text-gray-400">
                                            {officer.createdAt ? new Date(officer.createdAt).toLocaleDateString() : 'N/A'}
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleResetPassword(officer.id || officer._id)}
                                                    className="p-2 hover:bg-neutral-700 rounded-lg transition-colors cursor-pointer"
                                                    title="Reset Password"
                                                >
                                                    <IconKey size={18} className="text-yellow-400" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteOfficer(officer.id || officer._id)}
                                                    className="p-2 hover:bg-neutral-700 rounded-lg transition-colors cursor-pointer"
                                                    title="Delete Officer"
                                                >
                                                    <IconTrash size={18} className="text-red-400" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add Officer Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 max-w-md w-full"
                    >
                        <h3 className="text-xl font-bold text-white mb-6">Add Placement Officer</h3>
                        <form onSubmit={handleAddOfficer} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Full Name *
                                </label>
                                <input
                                    type="text"
                                    value={newOfficer.name}
                                    onChange={(e) => setNewOfficer({ ...newOfficer, name: e.target.value })}
                                    required
                                    className="w-full px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    value={newOfficer.email}
                                    onChange={(e) => setNewOfficer({ ...newOfficer, email: e.target.value })}
                                    required
                                    className="w-full px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    placeholder="john@college.edu"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    College
                                </label>
                                <input
                                    type="text"
                                    value={newOfficer.college}
                                    onChange={(e) => setNewOfficer({ ...newOfficer, college: e.target.value })}
                                    className="w-full px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    placeholder="ABC University"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Department
                                </label>
                                <input
                                    type="text"
                                    value={newOfficer.department}
                                    onChange={(e) => setNewOfficer({ ...newOfficer, department: e.target.value })}
                                    className="w-full px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    placeholder="Computer Science"
                                />
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors cursor-pointer"
                                >
                                    Add Officer
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Credentials Modal */}
            {showCredentialsModal && generatedCredentials && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 max-w-md w-full"
                    >
                        <h3 className="text-xl font-bold text-white mb-4">Login Credentials Generated</h3>
                        <p className="text-gray-400 mb-6">
                            Please save these credentials securely. The password will not be shown again.
                        </p>

                        <div className="space-y-4">
                            <div className="bg-neutral-800 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-400">Email</span>
                                    <button
                                        onClick={() => copyToClipboard(generatedCredentials.email, 'email')}
                                        className="p-1 hover:bg-neutral-700 rounded transition-colors cursor-pointer"
                                    >
                                        {copiedField === 'email' ? (
                                            <IconCheck size={16} className="text-green-400" />
                                        ) : (
                                            <IconCopy size={16} className="text-gray-400" />
                                        )}
                                    </button>
                                </div>
                                <p className="text-white font-mono text-sm break-all">{generatedCredentials.email}</p>
                            </div>

                            <div className="bg-neutral-800 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm text-gray-400">Password</span>
                                    <button
                                        onClick={() => copyToClipboard(generatedCredentials.password, 'password')}
                                        className="p-1 hover:bg-neutral-700 rounded transition-colors cursor-pointer"
                                    >
                                        {copiedField === 'password' ? (
                                            <IconCheck size={16} className="text-green-400" />
                                        ) : (
                                            <IconCopy size={16} className="text-gray-400" />
                                        )}
                                    </button>
                                </div>
                                <p className="text-white font-mono text-sm break-all">{generatedCredentials.password}</p>
                            </div>

                            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                                <p className="text-sm text-yellow-400">
                                    <strong>Important:</strong> Make sure to share these credentials with the placement officer securely. They can change their password after first login.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => {
                                setShowCredentialsModal(false);
                                setGeneratedCredentials(null);
                            }}
                            className="w-full mt-6 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors cursor-pointer"
                        >
                            Done
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
