"use client";
import React, { useState, useEffect } from "react";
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
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  IconUsers,
  IconTrophy,
  IconChartLine,
  IconTarget,
  IconLoader2,
  IconArrowUpRight,
  IconBuildingBank,
  IconAward
} from "@tabler/icons-react";
import OfficerSidebar from "@/components/OfficerSidebar";
import { api } from "@/lib/api";
import { toast } from "react-toastify";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  const [officerData, setOfficerData] = useState(null);

  useEffect(() => {
    const user = localStorage.getItem('officerUser');
    if (user) setOfficerData(JSON.parse(user));

    fetchData();
    // Auto-refresh every 30 seconds (same as admin panel)
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const response = await api.getDashboardStats();
      if (response.success) {
        setStats(response.data);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      // Use demo data if API fails
      setStats({
        totalStudents: 0,
        activeStudents: 0,
        avgReadiness: 0,
        competitions: 0
      });
      // Show error toast only once
      if (!stats) {
        toast.error('Could not connect to server. Please check if you are logged in.', {
          autoClose: 5000
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-950">
        <OfficerSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <IconLoader2 className="animate-spin text-blue-500" size={40} />
            <p className="text-gray-400 font-medium animate-pulse">Loading Dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // Demo data - will be replaced with real API data
  const statItems = [
    {
      title: "Total Students",
      value: stats?.totalStudents || "0",
      change: "+8%",
      icon: <IconUsers size={24} />,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      description: "From your college"
    },
    {
      title: "Avg. Readiness",
      value: `${stats?.avgReadiness || '0'}/1000`,
      change: stats?.avgReadiness > 500 ? "Good" : "Improving",
      icon: <IconTarget size={24} />,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      description: "College average"
    },
    {
      title: "Active Students",
      value: stats?.activeStudents || "0",
      change: "This month",
      icon: <IconChartLine size={24} />,
      color: "text-green-400",
      bg: "bg-green-500/10",
      description: "Recently active"
    },
    {
      title: "Competitions",
      value: stats?.competitionsParticipated || "0",
      change: "Participated",
      icon: <IconTrophy size={24} />,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
      description: "Total entries"
    },
  ];

  const performanceData = stats?.performanceData || [
    { month: 'Jan', score: 450 },
    { month: 'Feb', score: 520 },
    { month: 'Mar', score: 580 },
    { month: 'Apr', score: 620 },
    { month: 'May', score: 680 },
    { month: 'Jun', score: 720 },
  ];

  const skillDistribution = stats?.skillDistribution || [
    { name: 'DSA', value: 30, color: '#3b82f6' },
    { name: 'Web Dev', value: 25, color: '#10b981' },
    { name: 'AI/ML', value: 20, color: '#8b5cf6' },
    { name: 'Others', value: 25, color: '#f59e0b' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-950">
      <OfficerSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-8">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-black text-white mb-2"
              >
                Dashboard
              </motion.h1>
              <p className="text-gray-400 flex items-center gap-2">
                <IconBuildingBank size={16} />
                {officerData?.college || 'Your College'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="text-sm text-blue-400 font-mono">{lastUpdated}</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statItems.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`${item.bg} ${item.color} p-3 rounded-xl group-hover:scale-110 transition-transform duration-300`}>
                    {item.icon}
                  </div>
                  <span className="text-xs text-green-400 font-semibold flex items-center gap-1">
                    <IconArrowUpRight size={14} />
                    {item.change}
                  </span>
                </div>
                <h3 className="text-gray-400 text-sm font-medium mb-1">{item.title}</h3>
                <p className="text-3xl font-black text-white mb-1">{item.value}</p>
                <p className="text-xs text-gray-600">{item.description}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Trend */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Performance Trend</h2>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3b82f6" 
                    fillOpacity={1} 
                    fill="url(#colorScore)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Skill Distribution */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Skill Distribution</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={skillDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {skillDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
          >
            <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button className="p-4 bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/30 rounded-xl transition-all text-left group">
                <IconUsers className="text-blue-400 mb-2 group-hover:scale-110 transition-transform" size={24} />
                <h3 className="text-white font-bold">View All Students</h3>
                <p className="text-gray-400 text-sm">Browse student profiles</p>
              </button>
              <button className="p-4 bg-green-600/10 hover:bg-green-600/20 border border-green-600/30 rounded-xl transition-all text-left group">
                <IconChartLine className="text-green-400 mb-2 group-hover:scale-110 transition-transform" size={24} />
                <h3 className="text-white font-bold">Generate Report</h3>
                <p className="text-gray-400 text-sm">Export analytics data</p>
              </button>
              <button className="p-4 bg-violet-600/10 hover:bg-violet-600/20 border border-violet-600/30 rounded-xl transition-all text-left group">
                <IconAward className="text-violet-400 mb-2 group-hover:scale-110 transition-transform" size={24} />
                <h3 className="text-white font-bold">Top Performers</h3>
                <p className="text-gray-400 text-sm">View leaderboard</p>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
