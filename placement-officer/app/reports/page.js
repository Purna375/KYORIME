"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  IconFileAnalytics,
  IconDownload,
  IconCalendar,
  IconFilter,
  IconCheck
} from "@tabler/icons-react";
import OfficerSidebar from "@/components/OfficerSidebar";
import { api } from "@/lib/api";
import { toast } from "react-toastify";

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState(null);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    year: 'all',
    branch: 'all'
  });
  const [generating, setGenerating] = useState(false);

  const reportTypes = [
    {
      id: 'student_performance',
      title: 'Student Performance Report',
      description: 'Comprehensive analysis of student performance metrics',
      icon: '📊',
      color: 'blue'
    },
    {
      id: 'competition_participation',
      title: 'Competition Participation',
      description: 'Overview of competition participation and rankings',
      icon: '🏆',
      color: 'amber'
    },
    {
      id: 'skill_assessment',
      title: 'Skill Assessment Report',
      description: 'Detailed breakdown of skill proficiency across students',
      icon: '💡',
      color: 'green'
    },
    {
      id: 'placement_readiness',
      title: 'Placement Readiness',
      description: 'Assessment of overall placement readiness scores',
      icon: '🎯',
      color: 'violet'
    },
    {
      id: 'branch_comparison',
      title: 'Branch-wise Comparison',
      description: 'Compare performance metrics across different branches',
      icon: '📈',
      color: 'pink'
    },
    {
      id: 'custom_report',
      title: 'Custom Report',
      description: 'Generate a custom report with specific filters',
      icon: '⚙️',
      color: 'cyan'
    }
  ];

  const handleGenerateReport = async () => {
    if (!selectedReport) {
      toast.warning("Please select a report type");
      return;
    }

    setGenerating(true);
    try {
      await api.generateReport(selectedReport, filters);
      toast.success("Report generated successfully!");
    } catch (error) {
      toast.error("Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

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
              Reports
            </motion.h1>
            <p className="text-gray-400">
              Generate and download various analytical reports
            </p>
          </div>

          {/* Report Types Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reportTypes.map((report, index) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedReport(report.id)}
                className={`
                  relative p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300
                  ${selectedReport === report.id
                    ? `bg-${report.color}-600/20 border-${report.color}-500`
                    : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'
                  }
                `}
              >
                {selectedReport === report.id && (
                  <div className="absolute top-4 right-4">
                    <div className={`w-6 h-6 bg-${report.color}-500 rounded-full flex items-center justify-center`}>
                      <IconCheck size={16} className="text-white" />
                    </div>
                  </div>
                )}
                <div className="text-4xl mb-4">{report.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">{report.title}</h3>
                <p className="text-sm text-gray-400">{report.description}</p>
              </motion.div>
            ))}
          </div>

          {/* Filters */}
          {selectedReport && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <IconFilter size={24} />
                Report Filters
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-400 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={filters.startDate}
                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-400 mb-2">End Date</label>
                  <input
                    type="date"
                    value={filters.endDate}
                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-400 mb-2">Year</label>
                  <select
                    value={filters.year}
                    onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Years</option>
                    <option value="1st">1st Year</option>
                    <option value="2nd">2nd Year</option>
                    <option value="3rd">3rd Year</option>
                    <option value="4th">4th Year</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-400 mb-2">Branch</label>
                  <select
                    value={filters.branch}
                    onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Branches</option>
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="ECE">ECE</option>
                    <option value="MECH">MECH</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex gap-4">
                <button
                  onClick={handleGenerateReport}
                  disabled={generating}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl transition-all disabled:opacity-50"
                >
                  {generating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <IconDownload size={20} />
                      Generate Report
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setSelectedReport(null);
                    setFilters({ startDate: '', endDate: '', year: 'all', branch: 'all' });
                  }}
                  className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl transition-all"
                >
                  Clear Selection
                </button>
              </div>
            </motion.div>
          )}

          {/* Recent Reports */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6"
          >
            <h2 className="text-xl font-bold text-white mb-4">Recent Reports</h2>
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl hover:bg-gray-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <IconFileAnalytics className="text-blue-400" size={24} />
                    <div>
                      <h3 className="text-white font-semibold">Student Performance Report</h3>
                      <p className="text-sm text-gray-400">Generated on Jan {item}, 2026</p>
                    </div>
                  </div>
                  <button className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                    <IconDownload size={18} className="text-white" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
