"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconX,
  IconSparkles,
  IconLoader2,
  IconUsers,
  IconBriefcase,
  IconPalette,
} from "@tabler/icons-react";
import { toast } from 'react-toastify';

export default function CreatePresentationDialog({ isOpen, onClose, onCreate }) {
  const [formData, setFormData] = useState({
    topic: "",
    audience: "",
    slideCount: 10,
    style: "professional",
    includeImages: true,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.topic) {
      toast.warning("Please enter a topic");
      return;
    }

    setLoading(true);
    try {
      await onCreate(formData);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 border border-neutral-800 rounded-2xl max-w-2xl w-full p-8 shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-lg">
                    <IconSparkles className="text-cyan-400" size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Create AI Presentation
                    </h2>
                    <p className="text-neutral-400 text-sm">
                      Let AI generate your slides in seconds
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-neutral-800 rounded-lg transition-colors"
                >
                  <IconX className="text-neutral-400" size={20} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Topic */}
                <div>
                  <label className="block text-white font-medium mb-2 flex items-center gap-2">
                    <IconBriefcase size={18} className="text-cyan-400" />
                    Presentation Topic *
                  </label>
                  <input
                    type="text"
                    value={formData.topic}
                    onChange={(e) => handleChange("topic", e.target.value)}
                    placeholder="e.g., AI in Healthcare, Climate Change Solutions..."
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    required
                  />
                </div>

                {/* Audience */}
                <div>
                  <label className="block text-white font-medium mb-2 flex items-center gap-2">
                    <IconUsers size={18} className="text-purple-400" />
                    Target Audience
                  </label>
                  <input
                    type="text"
                    value={formData.audience}
                    onChange={(e) => handleChange("audience", e.target.value)}
                    placeholder="e.g., Business executives, Students, Technical team..."
                    className="w-full px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                  />
                </div>

                {/* Slide Count */}
                <div>
                  <label className="block text-white font-medium mb-2">
                    Number of Slides
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="5"
                      max="20"
                      value={formData.slideCount}
                      onChange={(e) => handleChange("slideCount", parseInt(e.target.value))}
                      className="flex-1 h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/30 rounded-lg text-cyan-400 font-bold min-w-[60px] text-center">
                      {formData.slideCount}
                    </div>
                  </div>
                </div>

                {/* Style */}
                <div>
                  <label className="block text-white font-medium mb-3 flex items-center gap-2">
                    <IconPalette size={18} className="text-pink-400" />
                    Presentation Style
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: "professional", label: "Professional", color: "blue" },
                      { value: "creative", label: "Creative", color: "purple" },
                      { value: "minimal", label: "Minimal", color: "green" },
                    ].map((style) => (
                      <button
                        key={style.value}
                        type="button"
                        onClick={() => handleChange("style", style.value)}
                        className={`p-4 rounded-xl border-2 transition-all ${formData.style === style.value
                            ? `border-${style.color}-500 bg-${style.color}-500/20`
                            : "border-neutral-700 bg-neutral-800 hover:border-neutral-600"
                          }`}
                      >
                        <p className={`font-semibold ${formData.style === style.value
                            ? `text-${style.color}-400`
                            : "text-neutral-400"
                          }`}>
                          {style.label}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Include Images */}
                <div className="flex items-center justify-between p-4 bg-neutral-800 rounded-xl">
                  <div>
                    <p className="text-white font-medium">Generate AI Images</p>
                    <p className="text-neutral-400 text-sm">
                      Add AI-generated images to slides
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.includeImages}
                      onChange={(e) => handleChange("includeImages", e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-500/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
                  </label>
                </div>

                {/* Submit Button */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-lg hover:shadow-cyan-500/50 text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <IconLoader2 className="animate-spin" size={20} />
                        Generating...
                      </>
                    ) : (
                      <>
                        <IconSparkles size={20} />
                        Generate Presentation
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
