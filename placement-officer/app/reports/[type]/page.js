"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  IconFileAnalytics,
  IconDownload,
  IconCalendar,
  IconFilter,
  IconChartBar,
  IconTrophy,
  IconBulb,
  IconTarget,
  IconChartLine,
  IconSettings,
  IconLoader2,
  IconArrowLeft,
  IconFileText,
  IconAlertCircle,
  IconCheck
} from "@tabler/icons-react";
import OfficerSidebar from "@/components/OfficerSidebar";
import { api } from "@/lib/api";
import { toast } from "react-toastify";

export default function ReportDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const reportType = params.type;

  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    year: 'all',
    branch: 'all'
  });
  const [generating, setGenerating] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const reportTypes = {
    'student_performance': {
      title: 'Student Performance Report',
      description: 'Comprehensive analysis of student performance metrics and progress tracking',
      icon: IconChartBar,
      color: 'blue',
      gradient: 'from-blue-600 to-blue-700'
    },
    'competition_participation': {
      title: 'Competition Participation',
      description: 'Detailed overview of competition participation and achievement records',
      icon: IconTrophy,
      color: 'amber',
      gradient: 'from-amber-600 to-amber-700'
    },
    'skill_assessment': {
      title: 'Skill Assessment Report',
      description: 'In-depth breakdown of skill proficiency levels across all students',
      icon: IconBulb,
      color: 'green',
      gradient: 'from-green-600 to-green-700'
    },
    'placement_readiness': {
      title: 'Placement Readiness',
      description: 'Comprehensive assessment of overall placement readiness scores',
      icon: IconTarget,
      color: 'violet',
      gradient: 'from-violet-600 to-violet-700'
    },
    'branch_comparison': {
      title: 'Branch-wise Comparison',
      description: 'Comparative analysis of performance metrics across departments',
      icon: IconChartLine,
      color: 'pink',
      gradient: 'from-pink-600 to-pink-700'
    },
    'custom_report': {
      title: 'Custom Report',
      description: 'Generate a customized report with specific filters and parameters',
      icon: IconSettings,
      color: 'cyan',
      gradient: 'from-cyan-600 to-cyan-700'
    }
  };

  const currentReport = reportTypes[reportType];
  const IconComponent = currentReport?.icon || IconFileText;

  if (!currentReport) {
    return (
      <div className="flex min-h-screen bg-gray-950 items-center justify-center">
        <div className="text-center">
          <IconAlertCircle size={64} className="text-red-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Report Type Not Found</h1>
          <button
            onClick={() => router.push('/reports')}
            className="mt-4 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all"
          >
            Back to Reports
          </button>
        </div>
      </div>
    );
  }

  const handleGenerateReport = async () => {
    setGenerating(true);
    try {
      const response = await api.generateReport(reportType, filters);
      if (response.success) {
        toast.success("Report generated successfully!");
        setReportData(response.data);
        setShowPreview(true);
      } else {
        toast.error(response.message || "Failed to generate report");
      }
    } catch (error) {
      console.error("Error generating report:", error);
      toast.error("Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadReport = () => {
    if (!reportData) return;
    
    // Create downloadable JSON file
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportType}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success("Report downloaded successfully!");
  };

  const renderReportPreview = () => {
    if (!reportData || !reportData.data) return null;

    const data = reportData.data;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-gray-900 to-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 shadow-xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <IconFileText size={24} className="text-green-400" />
            Report Preview
          </h2>
          <button
            onClick={handleDownloadReport}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all"
          >
            <IconDownload size={18} />
            Download
          </button>
        </div>

        <div className="space-y-4">
          {/* Student Performance */}
          {reportType === 'student_performance' && (
            <div className="bg-gray-800/50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-white mb-3">Performance Summary</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">Total Students</p>
                  <p className="text-2xl font-bold text-white">{data.students || 0}</p>
                </div>
                <div>
                  <p className="text-gray-400">Performance Records</p>
                  <p className="text-2xl font-bold text-white">{data.performanceData?.length || 0}</p>
                </div>
              </div>
            </div>
          )}

          {/* Competition Participation */}
          {reportType === 'competition_participation' && (
            <div className="bg-gray-800/50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-white mb-3">Competition Summary</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400">Total Participations</p>
                  <p className="text-2xl font-bold text-white">{data.totalParticipations || 0}</p>
                </div>
                <div>
                  <p className="text-gray-400">Submissions</p>
                  <p className="text-2xl font-bold text-white">{data.submissions?.length || 0}</p>
                </div>
              </div>
            </div>
          )}

          {/* Skill Assessment */}
          {reportType === 'skill_assessment' && (
            <div className="bg-gray-800/50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-white mb-3">Skill Summary</h3>
              <p className="text-gray-400 text-sm">
                Total Skill Records: <span className="text-white font-semibold">{data.skillData?.length || 0}</span>
              </p>
            </div>
          )}

          {/* Placement Readiness */}
          {reportType === 'placement_readiness' && (
            <div className="bg-gray-800/50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-white mb-3">Readiness Summary</h3>
              <p className="text-gray-400 text-sm">
                Students Assessed: <span className="text-white font-semibold">{data.readinessScores?.length || 0}</span>
              </p>
            </div>
          )}

          {/* Branch Comparison */}
          {reportType === 'branch_comparison' && (
            <div className="bg-gray-800/50 rounded-xl p-4">
              <h3 className="text-lg font-semibold text-white mb-3">Branch Comparison</h3>
              <div className="space-y-2">
                {data.branchComparison?.map((branch, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg">
                    <span className="text-white font-medium">{branch.branch}</span>
                    <div className="text-right">
                      <p className="text-gray-400 text-xs">Avg Score</p>
                      <p className="text-white font-bold">{branch.avgScore}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
            <IconCheck className="text-green-400" size={20} />
            <p className="text-sm text-green-400">Report generated successfully with real-time data</p>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-950">
      <OfficerSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-8">
          {/* Back Button */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => router.push('/reports')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <IconArrowLeft size={20} />
            Back to Reports
          </motion.button>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-gradient-to-br ${currentReport.gradient} rounded-2xl p-8 shadow-xl`}
          >
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                <IconComponent size={32} className="text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-black text-white mb-2">
                  {currentReport.title}
                </h1>
                <p className="text-white/80">
                  {currentReport.description}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Filters Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-gray-900 to-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 shadow-xl"
          >
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <IconFilter size={24} className="text-blue-400" />
              Configure Report Parameters
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <IconCalendar size={16} />
                  Start Date
                </label>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <IconCalendar size={16} />
                  End Date
                </label>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Graduation Year</label>
                <select
                  value={filters.year}
                  onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="all">All Years</option>
                  <option value="2022">2022</option>
                  <option value="2023">2023</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">Branch/Department</label>
                <select
                  value={filters.branch}
                  onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="all">All Branches</option>
                  <option value="CSE">Computer Science</option>
                  <option value="IT">Information Technology</option>
                  <option value="ECE">Electronics & Communication</option>
                  <option value="MECH">Mechanical Engineering</option>
                  <option value="EEE">Electrical Engineering</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleGenerateReport}
                disabled={generating}
                className={`flex items-center gap-2 px-8 py-4 bg-gradient-to-r ${currentReport.gradient} hover:opacity-90 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg`}
              >
                {generating ? (
                  <>
                    <IconLoader2 size={20} className="animate-spin" />
                    Generating Report...
                  </>
                ) : (
                  <>
                    <IconFileAnalytics size={20} />
                    Generate Report
                  </>
                )}
              </button>
              
              <button
                onClick={() => setFilters({ startDate: '', endDate: '', year: 'all', branch: 'all' })}
                className="px-6 py-4 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl transition-all border border-gray-700"
              >
                Reset Filters
              </button>
            </div>
          </motion.div>

          {/* Report Preview */}
          {showPreview && renderReportPreview()}
        </div>
      </div>
    </div>
  );
}
