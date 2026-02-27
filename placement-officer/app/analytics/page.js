"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import {
  IconChartBar,
  IconTrendingUp,
  IconUsers,
  IconTrophy,
  IconLoader2
} from "@tabler/icons-react";
import OfficerSidebar from "@/components/OfficerSidebar";
import { api } from "@/lib/api";

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchAnalytics, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await api.getAnalytics();
      if (response.success && response.data) {
        // Ensure all required properties exist
        setAnalytics({
          monthlyTrend: response.data.monthlyTrend || [],
          skillRadar: response.data.skillRadar || [],
          branchPerformance: response.data.branchPerformance || [],
          yearWiseDistribution: response.data.yearWiseDistribution || []
        });
      } else {
        setAnalytics(getDemoAnalytics());
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
      setAnalytics(getDemoAnalytics());
    } finally {
      setLoading(false);
    }
  };

  const getDemoAnalytics = () => ({
    monthlyTrend: [
      { month: 'Jan', students: 45, active: 38, score: 550 },
      { month: 'Feb', students: 52, active: 45, score: 580 },
      { month: 'Mar', students: 58, active: 50, score: 620 },
      { month: 'Apr', students: 65, active: 58, score: 650 },
      { month: 'May', students: 70, active: 62, score: 680 },
      { month: 'Jun', students: 75, active: 68, score: 720 },
    ],
    skillRadar: [
      { skill: 'Coding', score: 75 },
      { skill: 'Job Ready', score: 65 },
      { skill: 'Competition', score: 55 },
      { skill: 'Overall', score: 70 },
    ],
    branchPerformance: [
      { branch: 'CSE', avg_score: 720, students: 30 },
      { branch: 'IT', avg_score: 690, students: 25 },
      { branch: 'ECE', avg_score: 650, students: 20 },
      { branch: 'MECH', avg_score: 580, students: 15 },
    ],
    yearWiseDistribution: [
      { name: '1st', value: 25, color: '#3b82f6' },
      { name: '2nd', value: 30, color: '#10b981' },
      { name: '3rd', value: 28, color: '#f59e0b' },
      { name: '4th', value: 17, color: '#8b5cf6' },
    ]
  });

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-950">
        <OfficerSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <IconLoader2 className="animate-spin text-blue-500" size={40} />
            <p className="text-gray-400 font-medium">Loading Analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  const data = analytics || getDemoAnalytics();

  return (
    <div className="flex min-h-screen bg-gray-950">
      <OfficerSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div>
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-black text-white mb-2"
            >
              Analytics
            </motion.h1>
            <p className="text-gray-400">
              Detailed insights and performance metrics
            </p>
          </div>

          {/* Top Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: "Total Students", value: "75", icon: <IconUsers size={24} />, color: "blue" },
              { label: "Active This Month", value: "68", icon: <IconTrendingUp size={24} />, color: "green" },
              { label: "Avg. Score", value: "720", icon: <IconChartBar size={24} />, color: "amber" },
              { label: "Competitions", value: "24", icon: <IconTrophy size={24} />, color: "violet" },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-${stat.color}-600/10 border border-${stat.color}-600/30 rounded-2xl p-6`}
              >
                <div className={`text-${stat.color}-400 mb-3`}>{stat.icon}</div>
                <p className="text-3xl font-black text-white">{stat.value}</p>
                <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Trend */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Monthly Trend</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.monthlyTrend}>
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
                  <Line type="monotone" dataKey="students" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="active" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Skill Radar */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Skill Assessment</h2>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={data.skillRadar}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="skill" stroke="#9ca3af" />
                  <PolarRadiusAxis stroke="#9ca3af" />
                  <Radar name="Score" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Branch Performance */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Branch Performance</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.branchPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="branch" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1f2937', 
                      border: '1px solid #374151',
                      borderRadius: '8px'
                    }}
                  />
                  <Bar dataKey="avg_score" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Year Distribution */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Year-wise Distribution</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.yearWiseDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {data.yearWiseDistribution.map((entry, index) => (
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
        </div>
      </div>
    </div>
  );
}
