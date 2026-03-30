"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import {
  IconUsers,
  IconTrophy,
  IconFileAnalytics,
  IconServer,
  IconChartLine,
  IconArrowUpRight,
  IconArrowDownRight,
  IconLoader2,
  IconTarget,
  IconActivity
} from "@tabler/icons-react";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  const router = useRouter(); // Initialize useRouter

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('adminToken');
      
      // AdminGuard already handles redirect, just validate for API calls
      if (!token) return;

      try {
        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        };

        // Fetch basic stats
        const statsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/stats`, {
          headers,
          cache: 'no-store'
        });

        if (statsRes.status === 401) {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
          router.replace('/login');
          return;
        }
        const statsData = await statsRes.json();

        // Fetch detailed analytics
        const analyticsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app'}/api/admin/analytics`, {
          headers,
          cache: 'no-store'
        });
        // No need to check 401 again if statsRes already handled it, assuming both endpoints require same auth
        // If analyticsRes could also return 401 independently, you'd add another check here.
        const analyticsData = await analyticsRes.json();

        if (statsData.success) {
          setStats(statsData.data);
        } else {
          console.error("Stats API error:", statsData.message);
        }

        if (analyticsData.success) {
          setAnalytics(analyticsData.data);
        } else {
          console.error("Analytics API error:", analyticsData.message);
        }

        setLastUpdated(new Date().toLocaleTimeString());

      } catch (error) {
        console.error("Connectivity Issue: Dashboard could not reach the backend at https://kyorime.vercel.app/", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const handleFocus = () => fetchData();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchData();
      }
    };
    const handleRealtimeEvent = () => fetchData();

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('admin-realtime-event', handleRealtimeEvent);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('admin-realtime-event', handleRealtimeEvent);
    };
  }, [router]);

  const readinessPercent = Math.max(0, Math.min(100, Number((((analytics?.avgReadiness || 0) / 1000) * 100).toFixed(1))));
  const weeklyCompletion = stats?.stats?.assessmentsTaken || analytics?.totalAssessments || 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <IconLoader2 className="animate-spin text-violet-500" size={40} />
          <p className="text-gray-400 font-medium animate-pulse">Initializing Command Center...</p>
        </div>
      </div>
    );
  }

  const statItems = [
    {
      title: "Total Students",
      value: stats?.stats?.totalStudents || "0",
      change: "Live",
      icon: <IconUsers size={24} />,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      description: "Registered learners"
    },
    {
      title: "Avg. Readiness",
      value: `${analytics?.avgReadiness || '0'}/1000`,
      change: analytics?.avgReadiness > 500 ? "Good" : "Needs Work",
      icon: <IconTarget size={24} />,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      description: "Platform average"
    },
    {
      title: "Assessments",
      value: stats?.stats?.assessmentsTaken || analytics?.totalAssessments || "0",
      change: "Live",
      icon: <IconTrophy size={24} />,
      color: "text-green-400",
      bg: "bg-green-500/10",
      description: "Completed tests"
    },
    {
      title: "Server Status",
      value: stats?.stats?.serverStatus || "Healthy",
      change: "Optimal",
      icon: <IconServer size={24} />,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
      description: "System health"
    },
  ];

  const userGrowthData = analytics?.userGrowthData || [];
  const skillData = analytics?.skillData || [];

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-linear-to-r from-white via-gray-300 to-gray-500 bg-clip-text text-transparent">
            Command Center
          </h1>
          <p className="text-gray-400 mt-2 flex items-center gap-2">
            Real-time platform oversight and intelligence.
            <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
              Updated: {lastUpdated}
            </span>
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-xl">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
          <span className="text-xs font-bold text-gray-300 uppercase tracking-widest">Live Monitoring</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statItems.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-neutral-900/50 backdrop-blur-sm border border-neutral-800 p-6 rounded-2xl relative overflow-hidden group hover:border-violet-500/30 transition-all hover:bg-neutral-900"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-br from-violet-600/5 to-transparent -mr-16 -mt-16 rounded-full blur-3xl group-hover:from-violet-600/10 transition-colors"></div>

            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                {stat.icon}
              </div>
              <div className="flex flex-col items-end">
                <span className="text-xs font-black text-green-400 flex items-center gap-0.5">
                  <IconArrowUpRight size={14} />
                  {stat.change}
                </span>
              </div>
            </div>
            <h3 className="text-3xl font-black text-white tracking-tighter">{stat.value}</h3>
            <p className="text-xs font-bold text-gray-500 mt-1 uppercase tracking-wider">{stat.title}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* User Growth Trend - 2/3 Width */}
        <div className="lg:col-span-2 bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <IconChartLine size={20} className="text-violet-400" />
                Growth Intelligence
              </h3>
              <p className="text-xs text-gray-500 mt-1">Monthly user onboarding trends</p>
            </div>
            <div className="flex gap-2">
              <span className="text-[10px] font-bold px-2 py-1 rounded bg-neutral-800 text-gray-300 border border-neutral-700">6 MONTHS</span>
            </div>
          </div>

          <div className="h-72 w-full mt-auto">
            {userGrowthData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userGrowthData}>
                  <defs>
                    <linearGradient id="colorUsersNew" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#525252"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    stroke="#525252"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #262626', borderRadius: '12px', fontSize: '12px' }}
                    itemStyle={{ color: '#8b5cf6', fontWeight: 'bold' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="users"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorUsersNew)"
                    animationDuration={1500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-600 italic text-sm">
                Insufficient data for trend analysis
              </div>
            )}
          </div>
        </div>

        {/* Branch Distribution - 1/3 Width */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <IconFileAnalytics size={20} className="text-blue-400" />
            Skills Distribution
          </h3>
          <div className="h-72 w-full">
            {skillData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillData} layout="vertical" margin={{ left: -20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="#525252"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={80}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #262626', borderRadius: '12px' }}
                    cursor={{ fill: '#ffffff05' }}
                  />
                  <Bar
                    dataKey="count"
                    fill="#3b82f6"
                    radius={[0, 4, 4, 0]}
                    name="Students"
                    barSize={15}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-600 italic text-sm text-center px-4">
                No branch data available
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-neutral-800 grid grid-cols-2 gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
              Top performing tracks
            </div>
          </div>
        </div>

        {/* Bottom Row - Activity & More */}
        <div className="lg:col-span-1 bg-neutral-900 border border-neutral-800 rounded-2xl p-6 flex flex-col max-h-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <IconActivity size={20} className="text-emerald-400" />
              Live Activity
            </h3>
            <span className="text-[10px] font-black text-gray-500 uppercase">Recent</span>
          </div>

          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            {stats?.recentActivities?.length > 0 ? (
              stats.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 p-3 hover:bg-neutral-800/50 rounded-xl transition-all border border-transparent hover:border-neutral-800 group">
                  <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${activity.type === 'signup' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)]' :
                    activity.type === 'submission' ? 'bg-amber-500' :
                      'bg-violet-500'
                    }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-300 font-medium leading-tight group-hover:text-white transition-colors">{activity.message}</p>
                    <p className="text-[10px] text-gray-500 mt-1 font-bold uppercase tracking-tighter">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-600 gap-2 opacity-50">
                <IconActivity size={40} />
                <p className="text-sm italic">Pulse quiet...</p>
              </div>
            )}
          </div>
        </div>

        {/* Strategic Overview / Stats Summary */}
        <div className="lg:col-span-2 bg-[#0a0a0a] border border-neutral-800 rounded-2xl p-8 relative overflow-hidden flex items-center">
          <div className="relative z-10 flex-1">
            <h2 className="text-2xl font-black text-white mb-2 leading-tight">
              Platform Readiness is at <span className="text-violet-500 underline decoration-violet-500/30 underline-offset-8">{readinessPercent}%</span>
            </h2>
            <p className="text-gray-400 text-sm max-w-md mb-6 leading-relaxed">
              Total completed assessments tracked: {weeklyCompletion}. Insights refresh automatically from live admin analytics.
            </p>
            <div className="flex gap-4">
              <button className="px-5 py-2.5 bg-white text-black text-xs font-black rounded-lg hover:bg-gray-200 transition-colors uppercase tracking-widest cursor-pointer">
                Export Intelligence
              </button>
              <button className="px-5 py-2.5 bg-neutral-800 text-white text-xs font-black rounded-lg hover:bg-neutral-700 transition-colors uppercase tracking-widest cursor-pointer">
                System Health
              </button>
            </div>
          </div>

          <div className="absolute right-0 top-0 h-full w-1/3 opacity-20 pointer-events-none">
            <div className="h-full w-full bg-linear-to-l from-violet-600/20 to-transparent"></div>
          </div>
        </div>

      </div>

      <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #262626;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #404040;
                }
            `}</style>
    </div>
  );
}
