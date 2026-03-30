"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconSearch,
    IconUser,
    IconShieldLock,
    IconBan,
    IconTrash,
    IconLoader2,
    IconX,
    IconMail,
    IconPhone,
    IconSchool,
    IconCalendar,
    IconExternalLink,
    IconCheck,
    IconAlertCircle,
    IconHistory,
    IconShieldCheck,
    IconUserOff
} from '@tabler/icons-react';

export default function UsersPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        fetchUsers();
        const handleFocus = () => fetchUsers();
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchUsers();
            }
        };
        const handleRealtimeEvent = () => fetchUsers();

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('admin-realtime-event', handleRealtimeEvent);

        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('admin-realtime-event', handleRealtimeEvent);
        };
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        const token = localStorage.getItem('adminToken');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/users`, {
                headers: { 'Authorization': `Bearer ${token}` },
                cache: 'no-store'
            });
            const data = await res.json();
            if (data.success) {
                setUsers(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateUser = async (userId, updates) => {
        setActionLoading(true);
        const token = localStorage.getItem('adminToken');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/users/${userId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updates)
            });
            const data = await res.json();
            if (data.success) {
                setUsers(users.map(u => u.id === userId ? { ...u, ...updates } : u));
                if (selectedUser?.id === userId) setSelectedUser({ ...selectedUser, ...updates });
            }
        } catch (error) {
            alert("Failed to update user");
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm("Are you sure you want to delete this user? This action is irreversible.")) return;

        setActionLoading(true);
        const token = localStorage.getItem('adminToken');
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/users/${userId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setUsers(users.filter(u => u.id !== userId));
                if (selectedUser?.id === userId) setSelectedUser(null);
            }
        } catch (error) {
            alert("Failed to delete user");
        } finally {
            setActionLoading(false);
        }
    };

    const filteredUsers = users.filter(user =>
        user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 relative min-h-full">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Student Intelligence</h1>
                    <p className="text-gray-400 text-sm">Oversee all registered students and their platform activity.</p>
                </div>

                <div className="flex gap-4">
                    <div className="relative">
                        <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search students..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-neutral-900 border border-neutral-800 rounded-xl py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50 w-full md:w-64 transition-all"
                        />
                    </div>
                    <button
                        onClick={fetchUsers}
                        className="p-2 bg-neutral-900 border border-neutral-800 rounded-xl text-gray-400 hover:text-white transition-colors"
                    >
                        <IconHistory size={20} />
                    </button>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-neutral-800/30 text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">
                            <th className="px-6 py-5">Identified Student</th>
                            <th className="px-6 py-5 text-center">Authorization</th>
                            <th className="px-6 py-5 text-center">Status</th>
                            <th className="px-6 py-5">Registration</th>
                            <th className="px-6 py-5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/50">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-20 text-center">
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="w-12 h-12 border-4 border-violet-500/20 border-t-violet-500 rounded-full animate-spin"></div>
                                        <span className="text-gray-500 text-sm font-bold uppercase tracking-widest animate-pulse">Accessing Records...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-20 text-center text-gray-500 italic">
                                    No records found matching current query parameters.
                                </td>
                            </tr>
                        ) : (
                            filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-neutral-800/20 transition-all group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-11 h-11 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center text-violet-400 group-hover:border-violet-500/50 group-hover:bg-violet-500/5 transition-all">
                                                <IconUser size={22} className="group-hover:scale-110 transition-transform" />
                                            </div>
                                            <div>
                                                <p className="text-white font-bold tracking-tight">{user.full_name || 'Anonymous Learner'}</p>
                                                <p className="text-gray-500 text-xs font-mono">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${user.role === 'Admin' ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                                            }`}>
                                            {user.role || 'Student'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${user.status === 'Banned' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]'}`} />
                                            <span className="text-gray-300 text-[10px] font-black uppercase tracking-tighter">{user.status || 'Active'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-[11px] font-bold">
                                        {user.created_at ? new Date(user.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '---'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => handleUpdateUser(user.id, { status: user.status === 'Banned' ? 'Active' : 'Banned' })}
                                                className={`p-2 rounded-xl transition-all ${user.status === 'Banned' ? 'hover:bg-green-500/10 text-green-500' : 'hover:bg-red-500/10 text-red-400'}`}
                                                title={user.status === 'Banned' ? "Restore Access" : "Ban Student"}
                                            >
                                                {user.status === 'Banned' ? <IconCheck size={20} /> : <IconBan size={20} />}
                                            </button>
                                            <button
                                                onClick={() => setSelectedUser(user)}
                                                className="p-2 hover:bg-violet-500/10 rounded-xl text-violet-400 transition-all"
                                                title="View Intel"
                                            >
                                                <IconExternalLink size={20} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(user.id)}
                                                className="p-2 hover:bg-red-500/10 rounded-xl text-red-500 transition-all"
                                                title="Terminate Access"
                                            >
                                                <IconTrash size={20} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* User Detail Side Panel */}
            <AnimatePresence>
                {selectedUser && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedUser(null)}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 h-screen w-full max-w-md bg-neutral-900 border-l border-neutral-800 z-[101] p-8 shadow-2xl overflow-y-auto"
                        >
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-xl font-bold text-white tracking-tight">Student Intel Profile</h2>
                                <button onClick={() => setSelectedUser(null)} className="p-2 hover:bg-neutral-800 rounded-full text-gray-500 transition-colors">
                                    <IconX size={24} />
                                </button>
                            </div>

                            <div className="flex flex-col items-center mb-10 text-center">
                                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white mb-4 shadow-2xl shadow-violet-500/20 relative group">
                                    <IconUser size={48} />
                                    <div className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full border-4 border-neutral-900 flex items-center justify-center ${selectedUser.status === 'Banned' ? 'bg-red-500' : 'bg-green-500'}`}>
                                        {selectedUser.status === 'Banned' ? <IconUserOff size={14} className="text-white" /> : <IconCheck size={14} className="text-white" />}
                                    </div>
                                </div>
                                <h3 className="text-2xl font-black text-white">{selectedUser.full_name || 'Anonymous'}</h3>
                                <p className="text-violet-400 text-xs font-black uppercase tracking-[0.2em] mt-1">{selectedUser.role || 'Standard Student'}</p>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-neutral-800/40 border border-neutral-800 p-5 rounded-2xl">
                                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Account Metadata</h4>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <IconMail className="text-gray-500" size={18} />
                                            <span className="text-sm text-gray-300 font-medium">{selectedUser.email}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <IconPhone className="text-gray-500" size={18} />
                                            <span className="text-sm text-gray-300 font-medium">{selectedUser.phone || 'No phone recorded'}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <IconSchool className="text-gray-500" size={18} />
                                            <span className="text-sm text-gray-300 font-medium">{selectedUser.college_name || 'Individual Learner'}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <IconCalendar className="text-gray-500" size={18} />
                                            <span className="text-sm text-gray-300 font-medium italic">Member since {new Date(selectedUser.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-neutral-800/40 border border-neutral-800 p-5 rounded-2xl">
                                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Control Center</h4>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => handleUpdateUser(selectedUser.id, { role: selectedUser.role === 'Admin' ? 'Student' : 'Admin' })}
                                            className="flex flex-col items-center gap-2 p-4 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 rounded-2xl transition-all group"
                                        >
                                            <IconShieldLock className="text-amber-500" size={24} />
                                            <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Toggle Role</span>
                                        </button>
                                        <button
                                            onClick={() => handleUpdateUser(selectedUser.id, { status: selectedUser.status === 'Banned' ? 'Active' : 'Banned' })}
                                            className={`flex flex-col items-center gap-2 p-4 border rounded-2xl transition-all ${selectedUser.status === 'Banned'
                                                ? 'bg-green-500/5 hover:bg-green-500/10 border-green-500/20 text-green-500'
                                                : 'bg-red-500/5 hover:bg-red-500/10 border-red-500/20 text-red-500'
                                                }`}
                                        >
                                            {selectedUser.status === 'Banned' ? <IconCheck size={24} /> : <IconBan size={24} />}
                                            <span className="text-[10px] font-black uppercase tracking-widest">
                                                {selectedUser.status === 'Banned' ? 'Restore User' : 'Ban User'}
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-neutral-800/40 border border-neutral-800 p-5 rounded-2xl">
                                    <h4 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-4">Educational Metrics</h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-3 bg-black/20 rounded-xl border border-neutral-800">
                                            <p className="text-[10px] text-gray-600 font-black uppercase tracking-tighter">CGPA</p>
                                            <p className="text-lg font-black text-white">{selectedUser.cgpa || 'N/A'}</p>
                                        </div>
                                        <div className="p-3 bg-black/20 rounded-xl border border-neutral-800">
                                            <p className="text-[10px] text-gray-600 font-black uppercase tracking-tighter">Year</p>
                                            <p className="text-lg font-black text-white">{selectedUser.graduation_year || '---'}</p>
                                        </div>
                                    </div>
                                    <div className="mt-4 p-3 bg-black/20 rounded-xl border border-neutral-800">
                                        <p className="text-[10px] text-gray-600 font-black uppercase tracking-tighter">Branch</p>
                                        <p className="text-sm font-bold text-gray-300">{selectedUser.branch || 'General Track'}</p>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-neutral-800 flex gap-3">
                                    <button className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-black uppercase tracking-widest py-4 rounded-xl transition-all">
                                        Review Submissions
                                    </button>
                                    <button
                                        onClick={() => handleDeleteUser(selectedUser.id)}
                                        className="bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-black uppercase tracking-widest p-4 rounded-xl transition-all"
                                    >
                                        <IconTrash size={22} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Global Action Loader */}
            <AnimatePresence>
                {actionLoading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed bottom-8 right-8 bg-violet-600 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 z-[200]"
                    >
                        <IconLoader2 className="animate-spin" size={20} />
                        <span className="text-xs font-black uppercase tracking-widest">Executing Command...</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
