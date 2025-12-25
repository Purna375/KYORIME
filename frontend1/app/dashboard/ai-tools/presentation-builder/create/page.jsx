"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconArrowLeft,
  IconArrowRight,
  IconUpload,
  IconFile,
  IconPhoto,
  IconTemplate,
  IconWand,
  IconCheck,
  IconX,
  IconPlus,
  IconTrash,
  IconPencil,
  IconRefresh,
  IconSparkles,
  IconDownload,
  IconEye,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function CreatePresentation() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef(null);
  const templateFileRef = useRef(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    referenceDocument: null,
    numberOfSlides: 10,
    imageSource: "ai", // 'ai' or 'stock'
    selectedTemplate: null,
    customTemplate: null,
    outline: [],
  });

  // Mock template data
  const templates = [
    { id: 1, name: "Modern Business", preview: "/api/placeholder/400/300", category: "Business" },
    { id: 2, name: "Tech Gradient", preview: "/api/placeholder/400/300", category: "Technology" },
    { id: 3, name: "Minimal Clean", preview: "/api/placeholder/400/300", category: "Minimal" },
    { id: 4, name: "Corporate Professional", preview: "/api/placeholder/400/300", category: "Corporate" },
    { id: 5, name: "Creative Bold", preview: "/api/placeholder/400/300", category: "Creative" },
    { id: 6, name: "Academic", preview: "/api/placeholder/400/300", category: "Education" },
  ];

  // Mock outline data (will be AI generated)
  const [outline, setOutline] = useState([
    { id: 1, title: "Introduction", content: "Overview of the topic", slideNumber: 1 },
    { id: 2, title: "Problem Statement", content: "Identify key challenges", slideNumber: 2 },
    { id: 3, title: "Solution Overview", content: "Proposed solutions", slideNumber: 3 },
    { id: 4, title: "Implementation", content: "Step-by-step process", slideNumber: 4 },
    { id: 5, title: "Results & Impact", content: "Expected outcomes", slideNumber: 5 },
    { id: 6, title: "Conclusion", content: "Summary and next steps", slideNumber: 6 },
  ]);

  const [editingSlide, setEditingSlide] = useState(null);

  const handleFileUpload = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      if (type === "reference") {
        setFormData({ ...formData, referenceDocument: file });
      } else if (type === "template") {
        setFormData({ ...formData, customTemplate: file });
      }
    }
  };

  const handleGenerateOutline = async () => {
    setIsGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      setCurrentStep(4);
      setIsGenerating(false);
    }, 3000);
  };

  const handleGeneratePresentation = async () => {
    setIsGenerating(true);
    // Simulate presentation generation
    setTimeout(() => {
      router.push("/dashboard/ai-tools/presentation-builder");
    }, 4000);
  };

  const addSlide = () => {
    const newSlide = {
      id: outline.length + 1,
      title: `New Slide ${outline.length + 1}`,
      content: "Add content here",
      slideNumber: outline.length + 1,
    };
    setOutline([...outline, newSlide]);
  };

  const deleteSlide = (id) => {
    setOutline(outline.filter(slide => slide.id !== id));
  };

  const updateSlide = (id, updates) => {
    setOutline(outline.map(slide => slide.id === id ? { ...slide, ...updates } : slide));
    setEditingSlide(null);
  };

  const steps = [
    { number: 1, title: "Basic Info", icon: IconFile },
    { number: 2, title: "Design & Images", icon: IconPhoto },
    { number: 3, title: "Template", icon: IconTemplate },
    { number: 4, title: "Outline", icon: IconPencil },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border-b border-neutral-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard/ai-tools/presentation-builder">
                <motion.button
                  whileHover={{ scale: 1.05, x: -5 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 transition-all"
                >
                  <IconArrowLeft size={24} />
                </motion.button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-white">Create New Presentation</h1>
                <p className="text-gray-400 text-sm mt-1">AI-powered slide generation</p>
              </div>
            </div>

            {currentStep === 4 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleGeneratePresentation}
                disabled={isGenerating}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-semibold flex items-center space-x-2 shadow-lg shadow-cyan-500/30 disabled:opacity-50"
              >
                <IconWand size={20} />
                <span>{isGenerating ? "Generating..." : "Generate Presentation"}</span>
              </motion.button>
            )}
          </div>

          {/* Progress Steps */}
          <div className="mt-8 flex items-center justify-between max-w-3xl mx-auto">
            {steps.map((step, idx) => (
              <React.Fragment key={step.number}>
                <div className="flex flex-col items-center">
                  <motion.div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      currentStep >= step.number
                        ? "bg-cyan-500 border-cyan-500 text-white"
                        : "bg-neutral-800 border-neutral-700 text-gray-500"
                    }`}
                    whileHover={{ scale: 1.1 }}
                  >
                    {currentStep > step.number ? (
                      <IconCheck size={24} />
                    ) : (
                      <step.icon size={24} />
                    )}
                  </motion.div>
                  <span className={`mt-2 text-sm font-medium ${
                    currentStep >= step.number ? "text-cyan-400" : "text-gray-500"
                  }`}>
                    {step.title}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 transition-all ${
                    currentStep > step.number ? "bg-cyan-500" : "bg-neutral-800"
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-6"
            >
              <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl border border-neutral-800 p-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <IconFile className="mr-3 text-cyan-400" size={28} />
                  Basic Information
                </h2>

                {/* Title Input */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Presentation Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Q2 Sales Report 2025"
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </div>

                {/* Description */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Description / Topic
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the main topic or purpose of your presentation..."
                    rows={4}
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 resize-none"
                  />
                </div>

                {/* Reference Document Upload */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Reference Document (Optional)
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-neutral-700 rounded-xl p-8 text-center hover:border-cyan-500/50 transition-all cursor-pointer group"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={(e) => handleFileUpload(e, "reference")}
                      className="hidden"
                    />
                    <IconUpload size={48} className="mx-auto text-gray-600 group-hover:text-cyan-400 transition-colors mb-3" />
                    {formData.referenceDocument ? (
                      <div className="text-cyan-400 font-medium">{formData.referenceDocument.name}</div>
                    ) : (
                      <>
                        <p className="text-gray-400 mb-1">Upload a document for reference</p>
                        <p className="text-gray-600 text-sm">PDF, DOC, DOCX, TXT (Max 10MB)</p>
                      </>
                    )}
                  </div>
                </div>

                {/* Number of Slides */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Approximate Number of Slides
                  </label>
                  <input
                    type="number"
                    value={formData.numberOfSlides}
                    onChange={(e) => setFormData({ ...formData, numberOfSlides: parseInt(e.target.value) })}
                    min="5"
                    max="50"
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  />
                  <p className="text-gray-500 text-sm mt-2">Recommended: 5-20 slides</p>
                </div>
              </div>

              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentStep(2)}
                  disabled={!formData.title}
                  className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-semibold flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Next Step</span>
                  <IconArrowRight size={20} />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Design & Images */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-6"
            >
              <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl border border-neutral-800 p-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <IconPhoto className="mr-3 text-cyan-400" size={28} />
                  Design & Images
                </h2>

                {/* Image Source Selection */}
                <div className="mb-8">
                  <label className="block text-sm font-medium text-gray-300 mb-4">
                    Choose Image Source
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setFormData({ ...formData, imageSource: "ai" })}
                      className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
                        formData.imageSource === "ai"
                          ? "border-cyan-500 bg-cyan-500/10"
                          : "border-neutral-700 bg-neutral-800/50 hover:border-neutral-600"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <IconSparkles size={32} className={formData.imageSource === "ai" ? "text-cyan-400" : "text-gray-500"} />
                        {formData.imageSource === "ai" && <IconCheck size={24} className="text-cyan-400" />}
                      </div>
                      <h3 className="font-bold text-lg mb-2">AI Generated</h3>
                      <p className="text-gray-400 text-sm">Create unique images with AI based on your content</p>
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setFormData({ ...formData, imageSource: "stock" })}
                      className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
                        formData.imageSource === "stock"
                          ? "border-cyan-500 bg-cyan-500/10"
                          : "border-neutral-700 bg-neutral-800/50 hover:border-neutral-600"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <IconPhoto size={32} className={formData.imageSource === "stock" ? "text-cyan-400" : "text-gray-500"} />
                        {formData.imageSource === "stock" && <IconCheck size={24} className="text-cyan-400" />}
                      </div>
                      <h3 className="font-bold text-lg mb-2">Stock Images</h3>
                      <p className="text-gray-400 text-sm">Use professional photos from Unsplash, Pexels, etc.</p>
                    </motion.div>
                  </div>
                </div>

                {/* Image Source Info */}
                {formData.imageSource === "ai" && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4"
                  >
                    <div className="flex items-start">
                      <IconSparkles className="text-cyan-400 mr-3 mt-1 flex-shrink-0" size={20} />
                      <div>
                        <p className="text-cyan-400 font-medium mb-1">AI Image Generation</p>
                        <p className="text-gray-400 text-sm">Our AI will generate relevant images for each slide based on the content and context.</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {formData.imageSource === "stock" && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4"
                  >
                    <div className="flex items-start">
                      <IconPhoto className="text-blue-400 mr-3 mt-1 flex-shrink-0" size={20} />
                      <div>
                        <p className="text-blue-400 font-medium mb-1">Stock Photo Libraries</p>
                        <p className="text-gray-400 text-sm">We'll search and select the best matching images from Unsplash, Pexels, and other free stock photo sources.</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="flex justify-between">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentStep(1)}
                  className="px-8 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl font-semibold flex items-center space-x-2"
                >
                  <IconArrowLeft size={20} />
                  <span>Back</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentStep(3)}
                  className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-semibold flex items-center space-x-2"
                >
                  <span>Next Step</span>
                  <IconArrowRight size={20} />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Template Selection */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-6"
            >
              <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl border border-neutral-800 p-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <IconTemplate className="mr-3 text-cyan-400" size={28} />
                  Choose Template
                </h2>

                {/* Template Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  {templates.map((template) => (
                    <motion.div
                      key={template.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setFormData({ ...formData, selectedTemplate: template.id, customTemplate: null })}
                      className={`relative rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                        formData.selectedTemplate === template.id
                          ? "border-cyan-500 shadow-lg shadow-cyan-500/30"
                          : "border-neutral-700 hover:border-neutral-600"
                      }`}
                    >
                      <div className="aspect-video bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center">
                        <IconTemplate size={48} className="text-neutral-600" />
                      </div>
                      {formData.selectedTemplate === template.id && (
                        <div className="absolute top-2 right-2 w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center">
                          <IconCheck size={20} className="text-white" />
                        </div>
                      )}
                      <div className="p-3 bg-neutral-900/80 backdrop-blur">
                        <p className="font-semibold text-sm">{template.name}</p>
                        <p className="text-xs text-gray-500">{template.category}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Divider */}
                <div className="relative my-8">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-neutral-800"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-4 bg-neutral-900 text-gray-500">OR</span>
                  </div>
                </div>

                {/* Upload Custom Template */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    Upload Your Own Template
                  </label>
                  <div
                    onClick={() => templateFileRef.current?.click()}
                    className="border-2 border-dashed border-neutral-700 rounded-xl p-8 text-center hover:border-cyan-500/50 transition-all cursor-pointer group"
                  >
                    <input
                      ref={templateFileRef}
                      type="file"
                      accept=".pptx,.potx"
                      onChange={(e) => handleFileUpload(e, "template")}
                      className="hidden"
                    />
                    <IconUpload size={48} className="mx-auto text-gray-600 group-hover:text-cyan-400 transition-colors mb-3" />
                    {formData.customTemplate ? (
                      <div className="text-cyan-400 font-medium">{formData.customTemplate.name}</div>
                    ) : (
                      <>
                        <p className="text-gray-400 mb-1">Upload PowerPoint Template</p>
                        <p className="text-gray-600 text-sm">PPTX, POTX (Max 20MB)</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentStep(2)}
                  className="px-8 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl font-semibold flex items-center space-x-2"
                >
                  <IconArrowLeft size={20} />
                  <span>Back</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleGenerateOutline}
                  disabled={!formData.selectedTemplate && !formData.customTemplate || isGenerating}
                  className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-semibold flex items-center space-x-2 disabled:opacity-50"
                >
                  <IconWand size={20} />
                  <span>{isGenerating ? "Generating Outline..." : "Generate Outline"}</span>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 4: Outline Editor */}
          {currentStep === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-6"
            >
              <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl border border-neutral-800 p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold flex items-center">
                    <IconPencil className="mr-3 text-cyan-400" size={28} />
                    Presentation Outline
                  </h2>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={addSlide}
                    className="px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 rounded-lg font-medium flex items-center space-x-2 border border-cyan-500/30"
                  >
                    <IconPlus size={18} />
                    <span>Add Slide</span>
                  </motion.button>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-6">
                  <p className="text-blue-400 text-sm">
                    <IconSparkles className="inline mr-2" size={16} />
                    Review and edit the AI-generated outline. You can add, remove, or modify slides before final generation.
                  </p>
                </div>

                {/* Outline List */}
                <div className="space-y-3">
                  {outline.map((slide, index) => (
                    <motion.div
                      key={slide.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="bg-neutral-800/50 border border-neutral-700 rounded-xl p-4 hover:border-cyan-500/30 transition-all"
                    >
                      {editingSlide === slide.id ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={slide.title}
                            onChange={(e) => setOutline(outline.map(s => s.id === slide.id ? { ...s, title: e.target.value } : s))}
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg text-white focus:outline-none focus:border-cyan-500"
                            placeholder="Slide title"
                          />
                          <textarea
                            value={slide.content}
                            onChange={(e) => setOutline(outline.map(s => s.id === slide.id ? { ...s, content: e.target.value } : s))}
                            className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg text-white focus:outline-none focus:border-cyan-500 resize-none"
                            rows={2}
                            placeholder="Slide content"
                          />
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => setEditingSlide(null)}
                              className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg text-sm"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => updateSlide(slide.id, slide)}
                              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-sm"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4 flex-1">
                            <div className="w-10 h-10 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0">
                              <span className="text-cyan-400 font-bold">{index + 1}</span>
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg text-white mb-1">{slide.title}</h3>
                              <p className="text-gray-400 text-sm">{slide.content}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 ml-4">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setEditingSlide(slide.id)}
                              className="p-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg transition-all"
                            >
                              <IconPencil size={18} />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => deleteSlide(slide.id)}
                              className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all"
                            >
                              <IconTrash size={18} />
                            </motion.button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentStep(3)}
                  className="px-8 py-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl font-semibold flex items-center space-x-2"
                >
                  <IconArrowLeft size={20} />
                  <span>Back</span>
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl border border-cyan-500/30 p-12 max-w-md text-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-20 h-20 mx-auto mb-6"
              >
                <IconWand size={80} className="text-cyan-400" />
              </motion.div>
              <h3 className="text-2xl font-bold text-white mb-2">
                {currentStep === 3 ? "Generating Outline..." : "Creating Your Presentation..."}
              </h3>
              <p className="text-gray-400">
                {currentStep === 3
                  ? "AI is analyzing your input and creating the outline"
                  : "AI is designing slides based on your outline"}
              </p>
              <motion.div
                className="mt-6 h-2 bg-neutral-800 rounded-full overflow-hidden"
                initial={{ width: 0 }}
              >
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
                  animate={{ width: ["0%", "100%"] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CreatePresentation;

