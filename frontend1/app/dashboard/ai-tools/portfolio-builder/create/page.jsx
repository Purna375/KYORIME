"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  IconUpload,
  IconEdit,
  IconFileText,
  IconUser,
  IconMail,
  IconBriefcase,
  IconCode,
  IconWorld,
  IconArrowRight,
  IconX,
  IconCheck,
  IconSparkles,
} from "@tabler/icons-react";
import { toast } from 'react-toastify';
import Link from "next/link";

export default function CreatePortfolio() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Choose method, 2: Input form
  const [inputMethod, setInputMethod] = useState(null); // 'upload' or 'manual'
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    title: "",
    bio: "",
    skills: "",
    projects: "",
    experience: "",
    education: "",
    socialLinks: {
      github: "",
      linkedin: "",
      twitter: "",
      website: "",
    },
  });

  const handleFileUpload = (file) => {
    if (file && (file.type === "application/pdf" || file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document")) {
      setUploadedFile(file);
      setInputMethod("upload");
      // Don't change step, stay here but show generate button
    } else {
      toast.error("Please upload a PDF or DOCX file");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileUpload(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSocialLinkChange = (platform, value) => {
    setFormData((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [platform]: value },
    }));
  };

  const handleSubmit = async () => {
    setIsProcessing(true);

    try {
      let body;
      const headers = {};

      if (inputMethod === 'upload' && uploadedFile) {
        const formDataObj = new FormData();
        formDataObj.append('resume', uploadedFile);
        formDataObj.append('theme', 'modern');
        // We can append basic formData just in case, but it might be empty
        formDataObj.append('formData', JSON.stringify(formData));
        body = formDataObj;
        // Don't set Content-Type header for FormData, browser does it with boundary
      } else {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify({
          formData,
          theme: 'modern',
        });
      }

      // Call backend API to generate portfolio
      const response = await fetch('https://kyorime.vercel.app/api/portfolio/generate', {
        method: 'POST',
        headers,
        body,
      });

      const data = await response.json();

      if (data.success) {
        // Store portfolio data in localStorage
        localStorage.setItem(`portfolio_${data.portfolio.id}`, JSON.stringify(data.portfolio));

        // Navigate to editor
        router.push(`/dashboard/ai-tools/portfolio-builder/editor/${data.portfolio.id}`);
      } else {
        toast.error(data.error || 'Failed to generate portfolio');
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('Error generating portfolio:', error);
      toast.error('Failed to generate portfolio. Please try again.');
      setIsProcessing(false);
    }
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  return (
    <div className="min-h-screen bg-neutral-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <IconWorld size={32} className="text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Create Your Portfolio
          </h1>
          <p className="text-gray-400">
            Build a stunning portfolio website with AI-powered code generation
          </p>

          {/* Progress Steps */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1
                  ? "bg-purple-500 text-white"
                  : "bg-neutral-700 text-gray-400"
                  }`}
              >
                {step > 1 ? <IconCheck size={16} /> : "1"}
              </div>
              <span className="text-sm text-gray-400">Choose Method</span>
            </div>
            <div className="w-12 h-0.5 bg-neutral-700" />
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2
                  ? "bg-purple-500 text-white"
                  : "bg-neutral-700 text-gray-400"
                  }`}
              >
                2
              </div>
              <span className="text-sm text-gray-400">Enter Details</span>
            </div>
            <div className="w-12 h-0.5 bg-neutral-700" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-neutral-700 text-gray-400">
                3
              </div>
              <span className="text-sm text-gray-400">Edit & Publish</span>
            </div>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Step 1: Choose Input Method */}
          {step === 1 && (
            <motion.div
              key="step1"
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-6"
            >
              {/* Upload Document Option */}
              <motion.div
                className={`bg-neutral-800 border-2 rounded-2xl p-8 cursor-pointer transition-all ${isDragging
                  ? "border-purple-500 bg-purple-500/10"
                  : "border-neutral-700 hover:border-purple-500/50"
                  }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="text-center">
                  <div className="w-20 h-20 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <IconUpload size={40} className="text-purple-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    Upload Resume/Document
                  </h3>
                  <p className="text-gray-400 mb-6">
                    Upload your resume and let AI extract information automatically
                  </p>

                  <label htmlFor="file-upload">
                    <motion.div
                      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium cursor-pointer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <IconFileText size={20} />
                      Choose File (PDF or DOCX)
                    </motion.div>
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".pdf,.docx"
                    onChange={(e) => handleFileUpload(e.target.files[0])}
                    className="hidden"
                  />

                  <p className="text-sm text-gray-500 mt-4">
                    Or drag and drop your file here
                  </p>

                  {uploadedFile && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <IconFileText className="text-green-400" size={24} />
                          <div className="text-left">
                            <p className="text-white font-medium">{uploadedFile.name}</p>
                            <p className="text-sm text-gray-400">
                              {(uploadedFile.size / 1024).toFixed(2)} KB
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setUploadedFile(null);
                          }}
                          className="text-gray-400 hover:text-white"
                        >
                          <IconX size={20} />
                        </button>
                      </div>

                      <motion.button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSubmit();
                        }}
                        disabled={isProcessing}
                        className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg font-bold shadow-lg hover:shadow-green-500/20 flex items-center justify-center gap-2"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        {isProcessing ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Analyzing & Generating...
                          </>
                        ) : (
                          <>
                            <IconSparkles size={20} />
                            Generate Portfolio Now
                          </>
                        )}
                      </motion.button>
                    </motion.div>
                  )}
                </div>
              </motion.div>

              {/* Manual Input Option */}
              <motion.div
                className="bg-neutral-800 border-2 border-neutral-700 rounded-2xl p-8 cursor-pointer hover:border-pink-500/50 transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setInputMethod("manual");
                  setStep(2);
                }}
              >
                <div className="text-center">
                  <div className="w-20 h-20 bg-pink-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <IconEdit size={40} className="text-pink-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    Enter Details Manually
                  </h3>
                  <p className="text-gray-400 mb-6">
                    Fill in your information manually using our guided form
                  </p>

                  <motion.div
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-medium"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <IconUser size={20} />
                    Start Filling Form
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Step 2: Input Form */}
          {step === 2 && (
            <motion.div
              key="step2"
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-neutral-800 border border-neutral-700 rounded-2xl p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  {inputMethod === "upload"
                    ? "Verify Extracted Information"
                    : "Enter Your Information"}
                </h3>
                <button
                  onClick={() => {
                    setStep(1);
                    setInputMethod(null);
                    setUploadedFile(null);
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <IconX size={24} />
                </button>
              </div>

              {uploadedFile && (
                <div className="mb-6 p-4 bg-purple-500/10 border border-purple-500/30 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <IconFileText className="text-purple-400" size={24} />
                    <div>
                      <p className="text-white font-medium">{uploadedFile.name}</p>
                      <p className="text-sm text-gray-400">
                        {(uploadedFile.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-purple-400">
                    <IconSparkles size={20} />
                    <span className="text-sm">AI Extracted</span>
                  </div>
                </div>
              )}

              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <div className="relative">
                      <IconUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                      <input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => handleInputChange("fullName", e.target.value)}
                        placeholder="John Doe"
                        className="w-full pl-10 pr-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Professional Title *
                    </label>
                    <div className="relative">
                      <IconBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                      <input
                        type="text"
                        value={formData.title}
                        onChange={(e) => handleInputChange("title", e.target.value)}
                        placeholder="Full Stack Developer"
                        className="w-full pl-10 pr-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <IconMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="john@example.com"
                        className="w-full pl-10 pr-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Professional Bio *
                  </label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => handleInputChange("bio", e.target.value)}
                    placeholder="Tell us about yourself, your passion, and what drives you..."
                    rows={4}
                    className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                </div>

                {/* Skills */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Skills (comma-separated)
                  </label>
                  <textarea
                    value={formData.skills}
                    onChange={(e) => handleInputChange("skills", e.target.value)}
                    placeholder="React, Node.js, Python, AWS, Docker..."
                    rows={3}
                    className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                </div>

                {/* Projects */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Key Projects
                  </label>
                  <textarea
                    value={formData.projects}
                    onChange={(e) => handleInputChange("projects", e.target.value)}
                    placeholder="Describe your notable projects, one per line..."
                    rows={4}
                    className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                </div>

                {/* Experience */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Work Experience
                  </label>
                  <textarea
                    value={formData.experience}
                    onChange={(e) => handleInputChange("experience", e.target.value)}
                    placeholder="List your work experience..."
                    rows={4}
                    className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                </div>

                {/* Education */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Education
                  </label>
                  <textarea
                    value={formData.education}
                    onChange={(e) => handleInputChange("education", e.target.value)}
                    placeholder="List your educational background..."
                    rows={3}
                    className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                </div>

                {/* Social Links */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Social Links (Optional)
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="url"
                      value={formData.socialLinks.github}
                      onChange={(e) => handleSocialLinkChange("github", e.target.value)}
                      placeholder="GitHub URL"
                      className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                      type="url"
                      value={formData.socialLinks.linkedin}
                      onChange={(e) => handleSocialLinkChange("linkedin", e.target.value)}
                      placeholder="LinkedIn URL"
                      className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                      type="url"
                      value={formData.socialLinks.twitter}
                      onChange={(e) => handleSocialLinkChange("twitter", e.target.value)}
                      placeholder="Twitter/X URL"
                      className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <input
                      type="url"
                      value={formData.socialLinks.website}
                      onChange={(e) => handleSocialLinkChange("website", e.target.value)}
                      placeholder="Personal Website URL"
                      className="w-full px-4 py-3 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-neutral-700">
                <Link href="/dashboard/ai-tools/portfolio-builder">
                  <button className="px-6 py-3 text-gray-400 hover:text-white transition-colors">
                    Cancel
                  </button>
                </Link>

                <motion.button
                  onClick={handleSubmit}
                  disabled={!formData.fullName || !formData.title || !formData.bio || isProcessing}
                  className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <IconCode size={20} />
                      Generate Portfolio
                      <IconArrowRight size={20} />
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}


