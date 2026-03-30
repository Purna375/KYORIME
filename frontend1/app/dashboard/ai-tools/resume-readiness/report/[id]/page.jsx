"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    IconArrowLeft,
    IconCheck,
    IconX,
    IconAlertTriangle,
    IconTarget,
    IconLoader2,
    IconDownload,
    IconChartBar,
    IconBrain,
    IconListCheck,
    IconBulb
} from "@tabler/icons-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import jsPDF from "jspdf";

export default function AnalysisReportPage() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { backendToken: token } = useAuth();
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api'}/resume-readiness/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    const resData = await response.json();
                    if (resData.success) {
                        setData(resData.data);
                        return;
                    }
                }
                const localStore = JSON.parse(localStorage.getItem('resume_analyses_local') || '{}');
                if (localStore[id]) {
                    setData(localStore[id]);
                    setLoading(false);
                    return;
                }
                console.error("Analysis not found");
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, token]);

    const downloadPDF = () => {
        if (!data) return;

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 20;
        const contentWidth = pageWidth - 2 * margin;
        let yPos = margin;

        const checkPageBreak = (needed = 0) => {
            if (yPos + needed > pageHeight - margin) {
                doc.addPage();
                yPos = margin;
                return true;
            }
            return false;
        };

        const addText = (text, fontSize = 10, isBold = false, color = [0, 0, 0]) => {
            doc.setFontSize(fontSize);
            doc.setFont("helvetica", isBold ? "bold" : "normal");
            doc.setTextColor(color[0], color[1], color[2]);
            const lines = doc.splitTextToSize(text, contentWidth);
            lines.forEach(line => {
                checkPageBreak(fontSize * 0.5);
                doc.text(line, margin, yPos);
                yPos += fontSize * 0.5;
            });
            yPos += 3;
        };

        // Header
        doc.setFillColor(30, 30, 30); // Dark header
        doc.rect(0, 0, pageWidth, 40, "F");

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont("helvetica", "bold");
        doc.text("Resume Readiness Report", margin, 20);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Target Role: ${data.role}`, margin, 32);
        doc.text(`Date: ${new Date(data.createdAt || Date.now()).toLocaleDateString()}`, pageWidth - margin - 40, 32);

        yPos = 55;

        // Executive Summary & Score
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "bold");
        doc.text("Executive Summary", margin, yPos);
        yPos += 10;

        // Score Box
        doc.setDrawColor(200, 200, 200);
        doc.setFillColor(250, 250, 250);
        doc.roundedRect(margin, yPos, 40, 40, 3, 3, "FD");

        doc.setFontSize(20);
        doc.setTextColor(data.score >= 80 ? 34 : 220, data.score >= 80 ? 197 : 38, data.score >= 80 ? 94 : 38); // Green or Red ish
        doc.text(`${data.score}`, margin + 20, yPos + 18, { align: "center" });

        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text("SCORE", margin + 20, yPos + 28, { align: "center" });

        // Summary Text
        doc.setFontSize(10);
        doc.setTextColor(60, 60, 60);
        const summaryLines = doc.splitTextToSize(data.summary || "No summary available.", contentWidth - 50);
        doc.text(summaryLines, margin + 50, yPos + 10);

        yPos += 50;

        // Skills
        checkPageBreak(30);
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "bold");
        doc.text("Competency Analysis", margin, yPos);
        yPos += 10;

        // Found Skills
        doc.setFontSize(10);
        doc.text("Matched Skills:", margin, yPos);
        yPos += 7;
        let xPos = margin;
        (data.skill_analysis?.found_skills || []).forEach(skill => {
            const width = doc.getTextWidth(skill) + 6;
            if (xPos + width > pageWidth - margin) {
                xPos = margin;
                yPos += 10;
            }
            doc.setFillColor(220, 252, 231); // Light green
            doc.setDrawColor(34, 197, 94);
            doc.roundedRect(xPos, yPos - 5, width, 7, 2, 2, "FD");
            doc.setTextColor(21, 128, 61);
            doc.text(skill, xPos + 3, yPos);
            xPos += width + 2;
        });
        yPos += 15;

        // Critical Gaps
        checkPageBreak(30);
        doc.setTextColor(0, 0, 0);
        doc.text("Critical Gaps:", margin, yPos);
        yPos += 7;
        (data.skill_analysis?.missing_critical_skills || []).forEach(skill => {
            doc.setTextColor(220, 38, 38);
            doc.text(`• ${skill}`, margin, yPos);
            yPos += 6;
        });
        if (!data.skill_analysis?.missing_critical_skills?.length) {
            doc.setTextColor(100, 100, 100);
            doc.text("None detected.", margin, yPos);
            yPos += 6;
        }
        yPos += 8;

        // Detailed Gaps
        checkPageBreak(40);
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "bold");
        doc.text("Risk Assessment", margin, yPos);
        yPos += 8;
        doc.setFont("helvetica", "normal");
        (data.gaps || []).forEach(gap => {
            checkPageBreak(10);
            const gapLines = doc.splitTextToSize(`• ${gap}`, contentWidth);
            doc.text(gapLines, margin, yPos);
            yPos += gapLines.length * 5 + 3;
        });
        yPos += 5;

        // Evidence Table (Simplified Layout)
        checkPageBreak(40);
        doc.setFont("helvetica", "bold");
        doc.text("Evidence Validation", margin, yPos);
        yPos += 10;

        doc.setFillColor(245, 245, 245);
        doc.rect(margin, yPos - 5, contentWidth, 8, "F");
        doc.setFontSize(9);
        doc.text("SKILL", margin + 2, yPos);
        doc.text("STATUS", margin + 50, yPos);
        doc.text("EVIDENCE", margin + 90, yPos);
        yPos += 8;

        doc.setFont("helvetica", "normal");
        (data.evidence_validation || []).forEach(item => {
            checkPageBreak(15);
            doc.text(item.skill.substring(0, 25), margin + 2, yPos);

            if (item.status === 'Demonstrated') {
                doc.setTextColor(21, 128, 61);
            } else {
                doc.setTextColor(234, 179, 8);
            }
            doc.text(item.status, margin + 50, yPos);
            doc.setTextColor(60, 60, 60);

            const proofLines = doc.splitTextToSize(item.proof || "-", contentWidth - 90);
            doc.text(proofLines, margin + 90, yPos);
            yPos += Math.max(proofLines.length * 5, 8);
            doc.setDrawColor(240, 240, 240);
            doc.line(margin, yPos - 2, pageWidth - margin, yPos - 2);
        });
        yPos += 10;

        // Recommendations
        checkPageBreak(40);
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "bold");
        doc.text("Recommendations", margin, yPos);
        yPos += 10;

        (data.improvement_suggestions || []).forEach((sug, i) => {
            checkPageBreak(30);
            doc.setFillColor(248, 250, 252);
            doc.roundedRect(margin, yPos - 5, contentWidth, 25, 3, 3, "F");

            doc.setFontSize(9);
            doc.setTextColor(37, 99, 235); // Blue
            doc.text(`Suggestion #${i + 1} (${sug.section || 'General'})`, margin + 4, yPos);

            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            const sugText = doc.splitTextToSize(sug.suggestion, contentWidth - 8);
            doc.text(sugText, margin + 4, yPos + 6);

            yPos += 30;
        });

        doc.save(`${data.role.replace(/\s+/g, '_')}_Report.pdf`);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-white">
                <IconLoader2 size={48} className="animate-spin text-cyan-500 mb-4" />
                <p className="text-gray-400">Loading Report...</p>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-white">
                <IconAlertTriangle size={48} className="text-red-500 mb-4" />
                <p className="text-xl font-bold">Report Not Found</p>
                <Link href="/dashboard/ai-tools/resume-readiness" className="mt-4 text-cyan-400 hover:underline">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    // Helper for Score Ring on Screen
    const ScoreRing = ({ score }) => {
        const radius = 50;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset = circumference - (score / 100) * circumference;
        let color = "text-red-500";
        if (score >= 90) color = "text-green-500";
        else if (score >= 70) color = "text-cyan-500";
        else if (score >= 50) color = "text-yellow-500";

        return (
            <div className="relative w-40 h-40 flex items-center justify-center">
                <svg className="transform -rotate-90 w-full h-full">
                    <circle cx="80" cy="80" r={radius} stroke="currentColor" strokeWidth="10" fill="transparent" className="text-neutral-800" />
                    <circle cx="80" cy="80" r={radius} stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" className={`${color} transition-all duration-1000`} />
                </svg>
                <div className="absolute flex flex-col items-center">
                    <span className={`text-4xl font-bold ${color}`}>{score}</span>
                    <span className="text-xs text-gray-500 uppercase tracking-widest mt-1">Score</span>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-neutral-950 text-white p-8 font-sans pb-20">
            <div className="max-w-6xl mx-auto">
                <Link href="/dashboard/ai-tools/resume-readiness" className="flex items-center text-gray-400 hover:text-cyan-400 mb-8 transition-colors w-fit">
                    <IconArrowLeft size={20} className="mr-2" />
                    Back to Dashboard
                </Link>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">{data.role || "Target Role"}</h1>
                        <div className="flex items-center gap-2 text-gray-400">
                            <IconTarget size={16} />
                            <span>Readiness Analysis Report</span>
                            <span className="text-gray-600">•</span>
                            <span>{new Date(data.createdAt || Date.now()).toLocaleDateString()}</span>
                        </div>
                    </div>
                    <button
                        onClick={downloadPDF}
                        className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-white px-5 py-3 rounded-xl transition-all border border-neutral-700 hover:text-cyan-400 hover:border-cyan-500/50 shadow-lg"
                    >
                        <IconDownload size={20} />
                        Export PDF
                    </button>
                </div>

                {/* Score & Summary */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 flex flex-col items-center justify-center shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl"></div>
                        <ScoreRing score={data.score} />
                        <div className="mt-4 text-center z-10">
                            <h3 className="font-bold text-lg text-white">
                                {data.score >= 90 ? "Job Ready!" : data.score >= 70 ? "Strong Candidate" : "Needs Improvement"}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">Based on role requirements</p>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="md:col-span-2 bg-neutral-900 border border-neutral-800 rounded-3xl p-8 shadow-lg flex flex-col justify-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-neutral-800/20 to-transparent"></div>
                        <h3 className="text-xl font-bold text-white mb-4 z-10">Executive Summary</h3>
                        <p className="text-gray-300 leading-relaxed text-lg z-10">{data.summary || "No summary available."}</p>
                    </motion.div>
                </div>

                {/* Skills */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <div className="w-1 h-6 bg-cyan-500 rounded-full"></div> Skill Analysis
                        </h3>
                        <div className="space-y-6">
                            <div>
                                <h4 className="text-xs text-gray-500 uppercase tracking-widest mb-3">Detected Skills</h4>
                                <div className="flex flex-wrap gap-2">
                                    {data.skill_analysis?.found_skills?.map((skill, i) => (
                                        <span key={i} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-sm font-medium">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="text-xs text-gray-500 uppercase tracking-widest mb-3">Critical Gaps</h4>
                                <div className="flex flex-wrap gap-2">
                                    {data.skill_analysis?.missing_critical_skills?.length > 0 ? (
                                        data.skill_analysis?.missing_critical_skills.map((skill, i) => (
                                            <span key={i} className="bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 font-medium">
                                                <IconX size={14} /> {skill}
                                            </span>
                                        ))
                                    ) : <span className="text-gray-500 italic">None detected</span>}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <div className="w-1 h-6 bg-yellow-500 rounded-full"></div> Critical Gaps
                        </h3>
                        <ul className="space-y-4">
                            {data.gaps?.map((gap, i) => (
                                <li key={i} className="flex items-start gap-3 text-gray-300">
                                    <IconAlertTriangle className="text-yellow-500 flex-shrink-0 mt-1" size={18} />
                                    <span>{gap}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </div>

                {/* Evidence Table */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 mb-8 overflow-hidden">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <div className="w-1 h-6 bg-purple-500 rounded-full"></div> Evidence Validation
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-neutral-800 text-gray-500 text-xs uppercase tracking-wider">
                                    <th className="py-4 pr-4">Skill</th>
                                    <th className="py-4 px-4">Status</th>
                                    <th className="py-4 pl-4">Evidence</th>
                                </tr>
                            </thead>
                            <tbody className="text-gray-300 divide-y divide-neutral-800/50">
                                {data.evidence_validation?.map((item, i) => (
                                    <tr key={i} className="hover:bg-neutral-800/30 transition-colors">
                                        <td className="py-4 pr-4 font-bold text-white">{item.skill}</td>
                                        <td className="py-4 px-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase
                                                ${item.status === 'Demonstrated' ? 'bg-green-500/20 text-green-400' : ''}
                                                ${item.status === 'Mentioned' ? 'bg-yellow-500/20 text-yellow-400' : ''}
                                                ${item.status === 'Claimed' ? 'bg-red-500/20 text-red-400' : ''}
                                            `}>{item.status}</span>
                                        </td>
                                        <td className="py-4 pl-4 text-sm text-gray-400 italic">"{item.proof}"</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* Suggestions */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <div className="w-1 h-6 bg-blue-500 rounded-full"></div> AI Improvement Suggestions
                    </h3>
                    {data.improvement_suggestions?.map((suggestion, i) => (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }} key={i} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 hover:border-blue-500/30 transition-all">
                            <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-widest text-blue-400">
                                <span className="px-2 py-0.5 bg-blue-500/10 rounded">{suggestion.section || "General"}</span>
                                <span className="text-gray-600">•</span>
                                <span>Optimization</span>
                            </div>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="bg-red-500/5 p-5 rounded-xl border border-red-500/10">
                                    <p className="text-xs text-red-400 font-bold mb-2 uppercase">Original</p>
                                    <p className="text-gray-400 text-sm opacity-70">"{suggestion.current}"</p>
                                </div>
                                <div className="bg-green-500/5 p-5 rounded-xl border border-green-500/10 relative">
                                    <IconCheck size={16} className="absolute top-4 right-4 text-green-500" />
                                    <p className="text-xs text-green-400 font-bold mb-2 uppercase">Suggestion</p>
                                    <p className="text-white text-sm">"{suggestion.suggestion}"</p>
                                </div>
                            </div>
                            <p className="mt-4 text-sm text-gray-500 flex items-center gap-2">
                                <IconBrain className="text-blue-500" size={16} /> Why: {suggestion.reason}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}

