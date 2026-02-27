"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconX,
  IconUpload,
  IconFile,
  IconBriefcase,
  IconUser,
  IconVideo,
  IconAlertCircle,
} from "@tabler/icons-react";

const InterviewStartDialog = ({ onClose, onStartInterview }) => {
  const [formData, setFormData] = useState({
    role: "",
    experience: "",
    company: "",
    resume: null,
  });
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle file drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file && (file.type === "application/pdf" || file.name.endsWith(".pdf"))) {
      setFormData((prev) => ({ ...prev, resume: file }));
      setErrors((prev) => ({ ...prev, resume: null }));
    } else {
      setErrors((prev) => ({ ...prev, resume: "Please upload a PDF file" }));
    }
  };

  // Handle file input change
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && (file.type === "application/pdf" || file.name.endsWith(".pdf"))) {
      setFormData((prev) => ({ ...prev, resume: file }));
      setErrors((prev) => ({ ...prev, resume: null }));
    } else {
      setErrors((prev) => ({ ...prev, resume: "Please upload a PDF file" }));
    }
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.role.trim()) {
      newErrors.role = "Role is required";
    }
    if (!formData.experience.trim()) {
      newErrors.experience = "Experience level is required";
    }
    if (!formData.resume) {
      newErrors.resume = "Resume is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    // Simulate processing
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Start the interview
    onStartInterview(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="relative w-full max-w-2xl bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl shadow-2xl border border-cyan-500/20 max-h-[90vh] flex flex-col"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-neutral-800/50 hover:bg-neutral-700/50 text-white transition-colors"
        >
          <IconX size={20} />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 p-8 border-b border-cyan-500/20 flex-shrink-0">
          <div className="flex items-center gap-4 mb-2">
            <div className="p-3 bg-cyan-500/20 rounded-xl">
              <IconVideo className="text-cyan-400" size={32} />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">Start Mock Interview</h2>
              <p className="text-neutral-400 mt-1">
                Prepare for your dream job with AI-powered interviews
              </p>
            </div>
          </div>
        </div>

        {/* Form Content - Scrollable */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
          <div className="p-8 space-y-6">
            {/* Role Input */}
            <div>
              <label className="flex items-center gap-2 text-white font-semibold mb-2">
                <IconBriefcase size={20} className="text-cyan-400" />
                Target Role <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                placeholder="e.g., Senior Frontend Developer"
                className={`w-full px-4 py-3 bg-neutral-800/50 border ${errors.role ? "border-red-500" : "border-neutral-700"
                  } rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all`}
              />
              {errors.role && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <IconAlertCircle size={16} />
                  {errors.role}
                </p>
              )}
            </div>

            {/* Experience Level */}
            <div>
              <label className="flex items-center gap-2 text-white font-semibold mb-2">
                <IconUser size={20} className="text-cyan-400" />
                Experience Level <span className="text-red-500">*</span>
              </label>
              <select
                name="experience"
                value={formData.experience}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 bg-neutral-800/50 border ${errors.experience ? "border-red-500" : "border-neutral-700"
                  } rounded-xl text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all`}
              >
                <option value="">Select experience level</option>
                <option value="entry">Entry Level (0-2 years)</option>
                <option value="mid">Mid Level (3-5 years)</option>
                <option value="senior">Senior Level (5-8 years)</option>
                <option value="lead">Lead/Principal (8+ years)</option>
              </select>
              {errors.experience && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <IconAlertCircle size={16} />
                  {errors.experience}
                </p>
              )}
            </div>

            {/* Company (Optional) */}
            <div>
              <label className="flex items-center gap-2 text-white font-semibold mb-2">
                <IconBriefcase size={20} className="text-cyan-400" />
                Target Company <span className="text-neutral-500 text-sm">(Optional)</span>
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleInputChange}
                placeholder="e.g., Google, Microsoft, Startup"
                className="w-full px-4 py-3 bg-neutral-800/50 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
              />
            </div>

            {/* Resume Upload */}
            <div>
              <label className="flex items-center gap-2 text-white font-semibold mb-2">
                <IconFile size={20} className="text-cyan-400" />
                Upload Resume <span className="text-red-500">*</span>
              </label>
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragActive
                    ? "border-cyan-500 bg-cyan-500/10"
                    : errors.resume
                      ? "border-red-500 bg-neutral-800/30"
                      : "border-neutral-700 bg-neutral-800/30 hover:border-cyan-500/50"
                  }`}
              >
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center gap-3">
                  <div className="p-4 bg-cyan-500/10 rounded-full">
                    <IconUpload className="text-cyan-400" size={32} />
                  </div>
                  {formData.resume ? (
                    <div className="flex items-center gap-2">
                      <IconFile className="text-green-400" size={20} />
                      <span className="text-green-400 font-medium">
                        {formData.resume.name}
                      </span>
                    </div>
                  ) : (
                    <>
                      <p className="text-white font-medium">
                        Drop your resume here or click to browse
                      </p>
                      <p className="text-neutral-500 text-sm">PDF format only</p>
                    </>
                  )}
                </div>
              </div>
              {errors.resume && (
                <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
                  <IconAlertCircle size={16} />
                  {errors.resume}
                </p>
              )}
            </div>

            {/* Info Box */}
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <IconAlertCircle className="text-cyan-400 flex-shrink-0 mt-0.5" size={20} />
                <div className="text-sm text-neutral-300">
                  <p className="font-semibold text-white mb-1">What to expect:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Camera access will be requested for recording</li>
                    <li>Interview will run in fullscreen mode</li>
                    <li>AI will analyze your resume and ask relevant questions</li>
                    <li>Duration: 30-45 minutes</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${isSubmitting
                  ? "bg-neutral-700 cursor-not-allowed"
                  : "bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500"
                } shadow-lg shadow-cyan-500/20`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <IconVideo size={20} />
                  </motion.div>
                  Preparing Interview...
                </span>
              ) : (
                "Start Interview"
              )}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default InterviewStartDialog;
