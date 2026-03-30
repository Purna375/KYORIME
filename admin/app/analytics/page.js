"use client";
import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    AreaChart,
    Area
} from 'recharts';
import { IconArrowUpRight, IconArrowDownRight, IconDeviceDesktopAnalytics, IconLoader2 } from '@tabler/icons-react';
import { useState, useEffect } from 'react';

export default function AnalyticsPage() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const token = localStorage.getItem('adminToken');
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/analytics`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    cache: 'no-store'
                });
                const result = await res.json();
                if (result.success) {
                    setData(result.data);
                }
            } catch (error) {
                console.error("Failed to fetch analytics", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
        const handleFocus = () => fetchAnalytics();
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchAnalytics();
            }
        };
        const handleRealtimeEvent = () => fetchAnalytics();

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('admin-realtime-event', handleRealtimeEvent);

        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('admin-realtime-event', handleRealtimeEvent);
        };
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <IconLoader2 className="animate-spin text-violet-500" size={40} />
        </div>
    );

    const kpiCards = [
        { title: "Total Assessments", value: data?.totalAssessments || "0", change: "Live", positive: true },
        { title: "Avg. Readiness Score", value: `${data?.avgReadiness || '0'}/1000`, change: "Platform Avg", positive: true },
        { title: "User Regions", value: data?.skillData?.length || "0", change: "Active", positive: true },
    ];

    const userGrowthData = data?.userGrowthData || [];
    const skillData = data?.skillData || [];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Analytics Dashboard</h1>
                <p className="text-gray-400 mt-2">Deep dive into platform performance and user engagement.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {kpiCards.map((kpi, i) => (
                    <div key={i} className="bg-neutral-900 border border-neutral-800 p-6 rounded-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-violet-600/5 -mr-8 -mt-8 rounded-full blur-2xl group-hover:bg-violet-600/10 transition-colors"></div>
                        <p className="text-gray-400 text-sm mb-1">{kpi.title}</p>
                        <div className="flex items-end justify-between">
                            <h3 className="text-2xl font-bold text-white">{kpi.value}</h3>
                            <div className={`flex items-center text-sm ${kpi.positive ? 'text-green-400' : 'text-red-400'}`}>
                                {kpi.positive ? <IconArrowUpRight size={16} /> : <IconArrowDownRight size={16} />}
                                <span>{kpi.change}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Chart 1: Branch Distribution */}
                <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-6">Student Distribution (By Branch)</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={skillData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#171717', border: '1px solid #333', borderRadius: '8px' }}
                                    itemStyle={{ color: '#ccc' }}
                                />
                                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Students" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Chart 2: User Growth */}
                <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-xl">
                    <h3 className="text-lg font-bold text-white mb-6">User Growth Trend</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={userGrowthData}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#171717', border: '1px solid #333', borderRadius: '8px' }}
                                />
                                <Area type="monotone" dataKey="users" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorUsers)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>
        </div>
    );
}
