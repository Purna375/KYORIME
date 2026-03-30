"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  IconDownload,
  IconEdit,
  IconLoader2,
  IconFileTypePdf,
  IconFileTypeDoc,
  IconArrowLeft,
  IconEye,
  IconCode,
} from "@tabler/icons-react";
import { toast } from 'react-toastify';

const ResumePreview = () => {
  const params = useParams();
  const router = useRouter();
  const [resume, setResume] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [viewMode, setViewMode] = useState("pdf"); // "pdf" or "code"
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfError, setPdfError] = useState(null);

  useEffect(() => {
    if (params.id) {
      fetchResume();
    }
  }, [params.id]);

  const fetchResume = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "https://kyorime.vercel.app/api"}/resume/${params.id}`
      );
      const data = await response.json();

      if (data.success) {
        setResume(data.resume);
        // Generate PDF URL by fetching blob
        const pdfEndpoint = `${process.env.NEXT_PUBLIC_API_URL || "https://kyorime.vercel.app/api"}/resume/${params.id}/pdf`;
        fetchPdfBlob(pdfEndpoint);

        console.log('[Resume Preview] Resume data:', data.resume);
      } else {
        toast.error("Failed to load resume");
      }
    } catch (error) {
      console.error("Error fetching resume:", error);
      toast.error("Failed to load resume");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPdfBlob = async (url) => {
    try {
      setPdfError(null);
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to fetch PDF: ${res.statusText}`);
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      setPdfUrl(blobUrl);
    } catch (err) {
      console.error("PDF Blob fetch error:", err);
      setPdfError("Failed to load PDF preview. Backend compiler may be unavailable.");
    }
  };

  // Cleanup blob URL
  useEffect(() => {
    return () => {
      if (pdfUrl && pdfUrl.startsWith('blob:')) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);


  const handleDownload = async (format) => {
    if (format === "pdf") {
      if (pdfUrl) {
        const link = document.createElement("a");
        link.href = pdfUrl;
        link.download = `${resume.title || "resume"}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        toast.warning("PDF is not ready yet.");
      }
    } else if (format === "docx") {
      toast.info("DOCX conversion is not yet implemented. Download PDF and convert using an online tool.");
    }
    setShowDownloadMenu(false);
  };

  const handleEdit = () => {
    router.push(`/dashboard/ai-tools/resume-builder/edit/${params.id}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="text-center">
          <IconLoader2 className="animate-spin text-cyan-400 mx-auto mb-4" size={48} />
          <p className="text-gray-400">Loading resume...</p>
        </div>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Resume not found</p>
          <button
            onClick={() => router.push("/dashboard/ai-tools/resume-builder")}
            className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg font-medium"
          >
            Back to Resume Builder
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950">
      {/* Header */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border-b border-neutral-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => router.push("/dashboard/ai-tools/resume-builder")}
              className="mr-4 text-gray-400 hover:text-white transition-colors"
            >
              <IconArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center">
                <IconEye className="mr-2 text-cyan-400" size={28} />
                Resume Preview
              </h1>
              <p className="text-sm text-gray-400">{resume.title}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex bg-neutral-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode("pdf")}
                className={`px-4 py-2 rounded flex items-center transition-colors ${viewMode === "pdf"
                  ? "bg-cyan-500 text-white"
                  : "text-gray-400 hover:text-white"
                  }`}
              >
                <IconEye size={18} className="mr-2" />
                PDF
              </button>
              <button
                onClick={() => setViewMode("code")}
                className={`px-4 py-2 rounded flex items-center transition-colors ${viewMode === "code"
                  ? "bg-cyan-500 text-white"
                  : "text-gray-400 hover:text-white"
                  }`}
              >
                <IconCode size={18} className="mr-2" />
                Code
              </button>
            </div>

            {/* Download Button */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-lg font-semibold flex items-center shadow-lg"
              >
                <IconDownload size={20} className="mr-2" />
                Download
              </motion.button>

              {/* Download Menu */}
              {showDownloadMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 mt-2 w-48 bg-neutral-800 border border-neutral-700 rounded-lg shadow-xl overflow-hidden z-10"
                >
                  <button
                    onClick={() => handleDownload("pdf")}
                    className="w-full px-4 py-3 text-left text-white hover:bg-neutral-700 transition-colors flex items-center"
                  >
                    <IconFileTypePdf size={20} className="mr-3 text-red-400" />
                    Download as PDF
                  </button>
                  <button
                    onClick={() => handleDownload("docx")}
                    className="w-full px-4 py-3 text-left text-white hover:bg-neutral-700 transition-colors flex items-center"
                  >
                    <IconFileTypeDoc size={20} className="mr-3 text-blue-400" />
                    Download as DOCX
                  </button>
                </motion.div>
              )}
            </div>

            {/* Edit Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleEdit}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white rounded-lg font-semibold flex items-center shadow-lg"
            >
              <IconEdit size={20} className="mr-2" />
              Edit
            </motion.button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="h-[calc(100vh-80px)] bg-neutral-950">
        {viewMode === "pdf" ? (
          <div className="h-full w-full flex items-center justify-center bg-neutral-900">
            {pdfError ? (
              <div className="text-center p-8">
                <IconFileTypePdf className="text-red-400 mx-auto mb-4" size={64} />
                <h3 className="text-xl font-semibold text-white mb-2">PDF Generation Failed</h3>
                <p className="text-gray-400 mb-4">{pdfError}</p>
                <button
                  onClick={() => setViewMode("code")}
                  className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg font-medium"
                >
                  View LaTeX Code Instead
                </button>
              </div>
            ) : (
              <iframe
                src={pdfUrl}
                className="w-full h-full border-0"
                title="Resume PDF Preview"
                onError={() => {
                  console.error('[Resume Preview] PDF iframe failed to load');
                  setPdfError('Failed to load PDF. The LaTeX compiler may not be available.');
                }}
              />
            )}
          </div>
        ) : (
          <div className="h-full p-6 overflow-auto">
            <pre className="bg-neutral-900 text-gray-300 p-6 rounded-lg font-mono text-sm">
              {resume.latex_code}
            </pre>
          </div>
        )}
      </div>

      {/* Click outside to close download menu */}
      {showDownloadMenu && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowDownloadMenu(false)}
        />
      )}
    </div>
  );
};

export default ResumePreview;

