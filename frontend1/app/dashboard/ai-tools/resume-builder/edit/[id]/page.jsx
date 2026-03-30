"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  IconDeviceFloppy,
  IconLoader2,
  IconArrowLeft,
  IconEye,
  IconCode,
  IconRefresh,
} from "@tabler/icons-react";
import dynamic from "next/dynamic";
import { toast } from 'react-toastify';
import ConfirmationModal from "@/components/ui/ConfirmationModal";

// Dynamically import Monaco Editor to avoid SSR issues
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <IconLoader2 className="animate-spin text-cyan-400" size={48} />
    </div>
  ),
});

const ResumeEdit = () => {
  const params = useParams();
  const router = useRouter();
  const [resume, setResume] = useState(null);
  const [latexCode, setLatexCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [isCompilingPreview, setIsCompilingPreview] = useState(false);
  const [previewKey, setPreviewKey] = useState(0); // Force iframe reload
  const [showExitConfirmation, setShowExitConfirmation] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchResume();
    }
  }, [params.id]);

  // Auto-save every 30 seconds if there are unsaved changes
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      if (hasUnsavedChanges && latexCode) {
        handleSave(true); // Auto-save silently
      }
    }, 30000);

    return () => clearInterval(autoSaveInterval);
  }, [hasUnsavedChanges, latexCode]);

  const fetchResume = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "https://kyorime.vercel.app/api"}/resume/${params.id}`
      );
      const data = await response.json();

      if (data.success) {
        setResume(data.resume);
        setLatexCode(data.resume.latex_code);
        // Set initial PDF URL
        setPdfUrl(
          `${process.env.NEXT_PUBLIC_API_URL || "https://kyorime.vercel.app/api"}/resume/${params.id}/pdf`
        );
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

  const handleRefreshPreview = async () => {
    if (!latexCode) return;

    try {
      setIsCompilingPreview(true);

      // Create a blob URL for the preview
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "https://kyorime.vercel.app/api"}/resume/preview/pdf`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ latexCode }),
        }
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
        setPreviewKey((prev) => prev + 1); // Force iframe reload
      } else {
        const errorData = await response.json();
        toast.error(`Failed to compile preview: ${errorData.details || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error compiling preview:", error);
      toast.error("Failed to compile preview");
    } finally {
      setIsCompilingPreview(false);
    }
  };

  const handleSave = async (silent = false) => {
    try {
      setIsSaving(true);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "https://kyorime.vercel.app/api"}/resume/${params.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            latexCode,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setHasUnsavedChanges(false);
        setLastSaved(new Date());
        if (!silent) {
          toast.success("Resume saved successfully!");
        }
      } else {
        if (!silent) {
          toast.error("Failed to save resume");
        }
      }
    } catch (error) {
      console.error("Error saving resume:", error);
      if (!silent) {
        toast.error("Failed to save resume");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditorChange = useCallback((value) => {
    setLatexCode(value);
    setHasUnsavedChanges(true);
  }, []);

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
    <div className="min-h-screen bg-neutral-950 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border-b border-neutral-800 px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => {
                if (hasUnsavedChanges) {
                  setShowExitConfirmation(true);
                } else {
                  router.push(`/dashboard/ai-tools/resume-builder/preview/${params.id}`);
                }
              }}
              className="mr-4 text-gray-400 hover:text-white transition-colors"
            >
              <IconArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center">
                <IconCode className="mr-2 text-cyan-400" size={28} />
                Edit Resume
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-sm text-gray-400">{resume.title}</p>
                {hasUnsavedChanges && (
                  <span className="text-xs text-amber-400 flex items-center">
                    • Unsaved changes
                  </span>
                )}
                {lastSaved && !hasUnsavedChanges && (
                  <span className="text-xs text-green-400 flex items-center">
                    • Saved {new Date(lastSaved).toLocaleTimeString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSave(false)}
              disabled={isSaving || !hasUnsavedChanges}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 disabled:from-gray-600 disabled:to-gray-700 text-white rounded-lg font-semibold flex items-center shadow-lg transition-all"
            >
              {isSaving ? (
                <>
                  <IconLoader2 size={20} className="mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <IconDeviceFloppy size={20} className="mr-2" />
                  Save Changes
                </>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Split View: Editor on Left, Preview on Right */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Monaco Editor */}
        <div className="w-1/2 border-r border-neutral-800 flex flex-col">
          <div className="bg-neutral-900 px-4 py-2 border-b border-neutral-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-300 flex items-center">
              <IconCode size={16} className="mr-2 text-cyan-400" />
              LaTeX Code
            </h2>
            <div className="text-xs text-gray-500">
              {latexCode.split('\n').length} lines
            </div>
          </div>
          <div className="flex-1">
            <MonacoEditor
              height="100%"
              language="latex"
              theme="vs-dark"
              value={latexCode}
              onChange={handleEditorChange}
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                wordWrap: "on",
                tabSize: 2,
                formatOnPaste: true,
                formatOnType: true,
              }}
            />
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className="w-1/2 flex flex-col bg-neutral-900">
          <div className="bg-neutral-900 px-4 py-2 border-b border-neutral-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-300 flex items-center">
              <IconEye size={16} className="mr-2 text-cyan-400" />
              PDF Preview
            </h2>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRefreshPreview}
              disabled={isCompilingPreview}
              className="text-xs px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-700 text-white rounded flex items-center transition-all"
            >
              {isCompilingPreview ? (
                <>
                  <IconLoader2 size={14} className="mr-1.5 animate-spin" />
                  Compiling...
                </>
              ) : (
                <>
                  <IconRefresh size={14} className="mr-1.5" />
                  Refresh Preview
                </>
              )}
            </motion.button>
          </div>
          <div className="flex-1 overflow-hidden bg-neutral-800">
            {pdfUrl ? (
              <iframe
                key={previewKey}
                src={pdfUrl}
                className="w-full h-full border-0"
                title="Resume PDF Preview"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <IconEye size={48} className="mx-auto mb-3 text-gray-600" />
                  <p className="mb-3">No preview available</p>
                  <button
                    onClick={handleRefreshPreview}
                    className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded text-sm"
                  >
                    Generate Preview
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Info */}
      <div className="bg-neutral-900 border-t border-neutral-800 px-6 py-2 text-xs text-gray-500 flex items-center justify-between">
        <div>
          Keyboard shortcuts: <kbd className="px-2 py-1 bg-neutral-800 rounded">Ctrl+S</kbd> to save • <kbd className="px-2 py-1 bg-neutral-800 rounded">Ctrl+F</kbd> to find
        </div>
        <div className="flex items-center gap-2">
          <IconRefresh size={14} />
          Auto-saves every 30 seconds
        </div>
      </div>


      <ConfirmationModal
        isOpen={showExitConfirmation}
        title="Unsaved Changes"
        message="You have unsaved changes. Are you sure you want to leave? Your changes will be lost."
        confirmText="Yes, Leave"
        cancelText="Stay"
        onConfirm={() => {
          setShowExitConfirmation(false);
          router.push(`/dashboard/ai-tools/resume-builder/preview/${params.id}`);
        }}
        onCancel={() => setShowExitConfirmation(false)}
        isDangerous={true}
      />
    </div >
  );
};

export default ResumeEdit;

