"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import {
  IconUsers,
  IconTrophy,
  IconChartLine,
  IconTarget,
  IconLoader2,
  IconArrowUpRight,
  IconBuildingBank
} from "@tabler/icons-react";
import OfficerSidebar from "@/components/OfficerSidebar";
import { api } from "@/lib/api";
import { toast } from "react-toastify";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString());
  const [officerData, setOfficerData] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      setError(null);
      const response = await api.getDashboardStats();
      if (response.success) {
        setStats(response.data || null);
        setLastUpdated(new Date().toLocaleTimeString());
      } else {
        setError(response.message || "Failed to fetch dashboard data");
      }
    } catch (err) {
      const message = err.message || "Could not connect to server";
      setError(message);
      if (!stats) {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("officerToken");
    const user = localStorage.getItem("officerUser");

    if (!token || !user) {
      toast.error("Please login to access the dashboard");
      window.location.href = "/login";
      return;
    }

    try {
      setOfficerData(JSON.parse(user));
    } catch (err) {
      console.error("Failed to parse officer user:", err);
    }

    fetchData();

    const handleFocus = () => fetchData();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchData();
      }
    };
    const handleRealtimeEvent = () => fetchData();

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("officer-realtime-event", handleRealtimeEvent);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("officer-realtime-event", handleRealtimeEvent);
    };
  }, []);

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

  const statItems = [
    {
      title: "Total Students",
      value: stats?.totalStudents || 0,
      change: "Live",
      icon: <IconUsers size={24} />,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      description: "From your college"
    },
    {
      title: "Avg. Readiness",
      value: `${stats?.avgReadiness || 0}/1000`,
      change: stats?.avgReadiness > 500 ? "Good" : "Improving",
      icon: <IconTarget size={24} />,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      description: "College average"
    },
    {
      title: "Active Students",
      value: stats?.activeStudents || 0,
      change: "Live",
      icon: <IconChartLine size={24} />,
      color: "text-green-400",
      bg: "bg-green-500/10",
      description: "Recently active"
    },
    {
      title: "Competitions",
      value: stats?.competitions || 0,
      change: "Total",
      icon: <IconTrophy size={24} />,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
      description: "College entries"
    }
  ];

  const performanceData = stats?.performanceData || [];
  const skillDistribution = stats?.skillDistribution || [];

  return (
    <div className="flex min-h-screen bg-gray-950">
      <OfficerSidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-8">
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
                {officerData?.college || "-"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="text-sm text-blue-400 font-mono">{lastUpdated}</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statItems.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`${item.bg} ${item.color} p-3 rounded-xl`}>{item.icon}</div>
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Performance Trend</h2>
              <ResponsiveContainer width="100%" height={300}>
                {stats?.hasPerformanceData === false || performanceData.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500 text-sm">No performance data available</div>
                ) : (
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px" }} />
                    <Area type="monotone" dataKey="score" stroke="#3b82f6" fillOpacity={1} fill="url(#colorScore)" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Skill Distribution</h2>
              <ResponsiveContainer width="100%" height={300}>
                {stats?.hasSkillData === false || skillDistribution.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500 text-sm">No skill data available</div>
                ) : (
                  <PieChart>
                    <Pie
                      data={skillDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}%`}
                      outerRadius={100}
                      dataKey="value"
                    >
                      {skillDistribution.map((entry, index) => (
                        <Cell key={`skill-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #374151", borderRadius: "8px" }} />
                  </PieChart>
                )}
              </ResponsiveContainer>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
