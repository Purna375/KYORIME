"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  IconFileAnalytics,
  IconDownload,
  IconChartBar,
  IconTrophy,
  IconBulb,
  IconTarget,
  IconChartLine,
  IconSettings,
  IconLoader2,
  IconClock,
  IconAlertCircle,
  IconArrowRight
} from "@tabler/icons-react";
import OfficerSidebar from "@/components/OfficerSidebar";
import { api } from "@/lib/api";
import { toast } from "react-toastify";

export default function ReportsPage() {
  const router = useRouter();
  const [recentReports, setRecentReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportHistory();

    const handleFocus = () => fetchReportHistory();
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchReportHistory();
      }
    };
    const handleRealtimeEvent = () => fetchReportHistory();

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('officer-realtime-event', handleRealtimeEvent);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('officer-realtime-event', handleRealtimeEvent);
    };
  }, []);

  const fetchReportHistory = async () => {
    try {
      const response = await api.getReportHistory(10);
      if (response.success) {
        setRecentReports(response.data || []);
      }
    } catch (error) {
      console.error("Error fetching report history:", error);
    } finally {
      setLoading(false);
    }
  };

  const reportTypes = [
    {
      id: 'student_performance',
      title: 'Student Performance Report',
      description: 'Comprehensive analysis of student performance metrics and progress tracking',
      icon: IconChartBar,
      color: 'blue',
      gradient: 'from-blue-600 to-blue-700'
    },
    {
      id: 'competition_participation',
      title: 'Competition Participation',
      description: 'Detailed overview of competition participation and achievement records',
      icon: IconTrophy,
      color: 'amber',
      gradient: 'from-amber-600 to-amber-700'
    },
    {
      id: 'skill_assessment',
      title: 'Skill Assessment Report',
      description: 'In-depth breakdown of skill proficiency levels across all students',
      icon: IconBulb,
      color: 'green',
      gradient: 'from-green-600 to-green-700'
    },
    {
      id: 'placement_readiness',
      title: 'Placement Readiness',
      description: 'Comprehensive assessment of overall placement readiness scores',
      icon: IconTarget,
      color: 'violet',
      gradient: 'from-violet-600 to-violet-700'
    },
    {
      id: 'branch_comparison',
      title: 'Branch-wise Comparison',
      description: 'Comparative analysis of performance metrics across departments',
      icon: IconChartLine,
      color: 'pink',
      gradient: 'from-pink-600 to-pink-700'
    },
    {
      id: 'custom_report',
      title: 'Custom Report',
      description: 'Generate a customized report with specific filters and parameters',
      icon: IconSettings,
      color: 'cyan',
      gradient: 'from-cyan-600 to-cyan-700'
    }
  ];

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getReportTypeInfo = (type) => {
    const reportType = reportTypes.find(r => r.id === type);
    return reportType || { title: type, icon: IconFileAnalytics, color: 'gray' };
  };

  return (
    <div className="flex min-h-screen bg-gray-950">
      <OfficerSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl font-black text-white mb-2 flex items-center gap-3">
              <IconFileAnalytics size={36} className="text-blue-400" />
              Reports & Analytics
            </h1>
            <p className="text-gray-400">
              Generate comprehensive reports and download analytical insights
            </p>
          </motion.div>

          {/* Report Types Grid */}
          <div>
            <h2 className="text-xl font-bold text-white mb-4">Select Report Type</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reportTypes.map((report, index) => {
                const IconComponent = report.icon;
                return (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => router.push('/reports/' + report.id)}
                    className="relative p-6 rounded-2xl cursor-pointer transition-all duration-300 group bg-gray-900/50 border-2 border-gray-800 hover:border-gray-700 hover:bg-gray-900 hover:shadow-xl"
                  >
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-all bg-opacity-10"
                         style={{ backgroundColor: (report.color === 'blue' ? '#3b82f6' : report.color === 'amber' ? '#f59e0b' : report.color === 'green' ? '#10b981' : report.color === 'violet' ? '#8b5cf6' : report.color === 'pink' ? '#ec4899' : '#06b6d4') + '20' }}>
                      <IconComponent 
                        size={28} 
                        style={{ color: report.color === 'blue' ? '#60a5fa' : report.color === 'amber' ? '#fbbf24' : report.color === 'green' ? '#34d399' : report.color === 'violet' ? '#a78bfa' : report.color === 'pink' ? '#f472b6' : '#22d3ee' }}
                      />
                    </div>
                    
                    <h3 className="text-lg font-bold mb-2 text-gray-200 group-hover:text-white transition-colors">
                      {report.title}
                    </h3>
                    
                    <p className="text-sm text-gray-400 mb-4">
                      {report.description}
                    </p>

                    <div className="flex items-center gap-2 text-sm font-semibold group-hover:gap-3 transition-all"
                         style={{ color: report.color === 'blue' ? '#60a5fa' : report.color === 'amber' ? '#fbbf24' : report.color === 'green' ? '#34d399' : report.color === 'violet' ? '#a78bfa' : report.color === 'pink' ? '#f472b6' : '#22d3ee' }}>
                      <span>Generate Report</span>
                      <IconArrowRight size={18} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Recent Reports */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-linear-to-br from-gray-900 to-gray-900/50 backdrop-blur border border-gray-800 rounded-2xl p-6 shadow-xl"
          >
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <IconClock size={24} className="text-blue-400" />
              Recent Reports
            </h2>
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <IconLoader2 size={32} className="text-blue-400 animate-spin" />
              </div>
            ) : recentReports.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <IconAlertCircle size={48} className="text-gray-500 mb-4" />
                <p className="text-gray-400 font-medium mb-1">No Reports Generated Yet</p>
                <p className="text-gray-500 text-sm">Generate your first report to see it here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentReports.map((report, index) => {
                  const reportInfo = getReportTypeInfo(report.report_type);
                  const IconComponent = reportInfo.icon;
                  
                  return (
                    <motion.div
                      key={report.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl hover:bg-gray-800 transition-all border border-gray-700/50 hover:border-gray-600 group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-all"
                             style={{ backgroundColor: (reportInfo.color === 'blue' ? '#3b82f6' : reportInfo.color === 'amber' ? '#f59e0b' : reportInfo.color === 'green' ? '#10b981' : reportInfo.color === 'violet' ? '#8b5cf6' : reportInfo.color === 'pink' ? '#ec4899' : '#06b6d4') + '20' }}>
                          <IconComponent size={24}
                                       style={{ color: reportInfo.color === 'blue' ? '#60a5fa' : reportInfo.color === 'amber' ? '#fbbf24' : reportInfo.color === 'green' ? '#34d399' : reportInfo.color === 'violet' ? '#a78bfa' : reportInfo.color === 'pink' ? '#f472b6' : '#22d3ee' }} />
                        </div>
                        <div>
                          <h3 className="text-white font-semibold">{reportInfo.title}</h3>
                          <p className="text-sm text-gray-400 flex items-center gap-2">
                            <IconClock size={14} />
                            {formatDate(report.generated_at)}
                          </p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => api.getReportDetails(report.id).then(res => {
                          if (res.success) {
                            toast.success("Report data loaded!");
                            console.log(res.data);
                          }
                        })}
                        className="p-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-all shadow-lg hover:shadow-blue-500/20"
                      >
                        <IconDownload size={18} className="text-white" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}