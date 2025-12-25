'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  IconSparkles,
  IconDownload,
  IconRefresh,
  IconLoader2,
  IconBulb,
  IconCode,
  IconTarget,
  IconClock,
  IconBook,
  IconRocket,
  IconChevronDown,
  IconChevronUp,
  IconTrophy,
  IconBrain,
} from '@tabler/icons-react';
import { SiRoboflow } from 'react-icons/si';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import jsPDF from 'jspdf';

export default function ProjectIdeaGenerator() {
  const [formData, setFormData] = useState({
    interests: '',
    skillLevel: 'Intermediate',
    techStack: '',
  });
  const [loading, setLoading] = useState(false);
  const [ideas, setIdeas] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [expandedCards, setExpandedCards] = useState(new Set());
  const [mounted, setMounted] = useState(false);

  // Create a pulse animation effect
  const pulseValue = useMotionValue(0);
  const pulseOpacity = useTransform(pulseValue, [0, 1], [0.4, 0.8]);
  const pulseScale = useTransform(pulseValue, [0, 0.5, 1], [1, 1.05, 1]);

  useEffect(() => {
    const pulseAnimation = () => {
      pulseValue.set(0);
      setTimeout(() => {
        pulseValue.set(1);
      }, 100);
    };

    const pulseInterval = setInterval(pulseAnimation, 3000);
    pulseAnimation();

    return () => clearInterval(pulseInterval);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleCard = (index) => {
    setExpandedCards((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setExpandedCards(new Set());

    try {
      const response = await fetch('http://localhost:5000/api/project-ideas/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setIdeas(data.ideas);
        setMetadata(data.metadata);
        
        // Store in localStorage
        localStorage.setItem('projectIdeas', JSON.stringify({
          ideas: data.ideas,
          metadata: data.metadata,
        }));
      } else {
        alert(data.error || 'Failed to generate ideas');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to generate project ideas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - 2 * margin;
    let yPosition = margin;

    const addText = (text, fontSize = 10, isBold = false) => {
      doc.setFontSize(fontSize);
      doc.setFont('helvetica', isBold ? 'bold' : 'normal');
      const lines = doc.splitTextToSize(text, contentWidth);
      
      lines.forEach(line => {
        if (yPosition > pageHeight - margin) {
          doc.addPage();
          yPosition = margin;
        }
        doc.text(line, margin, yPosition);
        yPosition += fontSize * 0.5;
      });
      yPosition += 3;
    };

    // Title
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, pageWidth, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('AI Project Ideas Report', pageWidth / 2, 20, { align: 'center' });
    
    yPosition = 40;
    doc.setTextColor(0, 0, 0);

    // Metadata
    if (metadata) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated: ${new Date(metadata.generatedAt).toLocaleDateString()}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Interests: ${metadata.interests}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Skill Level: ${metadata.skillLevel}`, margin, yPosition);
      yPosition += 6;
      doc.text(`Tech Stack: ${metadata.techStack}`, margin, yPosition);
      yPosition += 12;
    }

    // Add each project idea
    ideas.forEach((idea, index) => {
      if (yPosition > pageHeight - 80) {
        doc.addPage();
        yPosition = margin;
      }

      doc.setFillColor(243, 244, 246);
      doc.rect(margin - 5, yPosition - 5, contentWidth + 10, 12, 'F');
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(99, 102, 241);
      doc.text(`${index + 1}. ${idea.projectTitle}`, margin, yPosition + 3);
      yPosition += 15;
      doc.setTextColor(0, 0, 0);

      addText(idea.shortDescription, 10);
      yPosition += 2;

      doc.setFont('helvetica', 'bold');
      doc.text('Real-World Use Case:', margin, yPosition);
      yPosition += 5;
      addText(idea.realWorldUseCase, 10);

      doc.setFont('helvetica', 'bold');
      doc.text(`Difficulty: `, margin, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(idea.difficultyLevel, margin + 22, yPosition);
      doc.setFont('helvetica', 'bold');
      doc.text(`Time: `, margin + 60, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(idea.estimatedTime, margin + 75, yPosition);
      yPosition += 8;

      doc.setFont('helvetica', 'bold');
      doc.text('Required Skills:', margin, yPosition);
      yPosition += 5;
      doc.setFont('helvetica', 'normal');
      addText(idea.requiredSkills.join(', '), 10);

      doc.setFont('helvetica', 'bold');
      doc.text('Key Features:', margin, yPosition);
      yPosition += 5;
      doc.setFont('helvetica', 'normal');
      idea.keyFeatures.forEach((feature) => {
        addText(`• ${feature}`, 10);
      });

      doc.setFont('helvetica', 'bold');
      doc.text('Learning Outcomes:', margin, yPosition);
      yPosition += 5;
      doc.setFont('helvetica', 'normal');
      idea.learningOutcomes.forEach((outcome) => {
        addText(`• ${outcome}`, 10);
      });

      yPosition += 8;
    });

    doc.save(`project-ideas-${Date.now()}.pdf`);
  };

  const loadFromLocalStorage = () => {
    const stored = localStorage.getItem('projectIdeas');
    if (stored) {
      const data = JSON.parse(stored);
      setIdeas(data.ideas);
      setMetadata(data.metadata);
    } else {
      alert('No saved project ideas found');
    }
  };

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'Beginner':
        return 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20';
      case 'Intermediate':
        return 'bg-amber-500/10 text-amber-600 border border-amber-500/20';
      case 'Advanced':
        return 'bg-rose-500/10 text-rose-600 border border-rose-500/20';
      default:
        return 'bg-gray-500/10 text-gray-600 border border-gray-500/20';
    }
  };

  if (!mounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4"
        >
          <div className="flex items-center justify-center gap-3">
            <motion.div
              animate={{
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                repeatDelay: 3,
              }}
            >
              <IconBulb className="w-12 h-12 text-indigo-600 dark:text-indigo-400" />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
              AI Project Idea Generator
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Discover personalized project ideas powered by AI to enhance your portfolio and accelerate your learning journey
          </p>
        </motion.div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative group"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Interests */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    <IconTarget className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Your Interests *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.interests}
                    onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
                    placeholder="e.g., Web development, AI, Finance"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none transition text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                  />
                </div>

                {/* Skill Level */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    <IconTrophy className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Skill Level *
                  </label>
                  <select
                    value={formData.skillLevel}
                    onChange={(e) => setFormData({ ...formData, skillLevel: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none transition text-gray-900 dark:text-gray-100"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {/* Tech Stack */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  <IconCode className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Preferred Tech Stack (Optional)
                </label>
                <input
                  type="text"
                  value={formData.techStack}
                  onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
                  placeholder="e.g., React, Node.js, MongoDB, Python"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent outline-none transition text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-4">
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25"
                >
                  {loading ? (
                    <>
                      <IconLoader2 className="w-5 h-5 animate-spin" />
                      Generating Ideas...
                    </>
                  ) : (
                    <>
                      <IconSparkles className="w-5 h-5" />
                      Generate Ideas
                    </>
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  onClick={loadFromLocalStorage}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 flex items-center gap-2"
                >
                  <IconRefresh className="w-5 h-5" />
                  Load Saved
                </motion.button>
              </div>
            </form>
          </div>
        </motion.div>

        {/* Loading Animation */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16 space-y-4"
            >
              <motion.div
                style={{ opacity: pulseOpacity, scale: pulseScale }}
                className="relative"
              >
                <SiRoboflow className="w-20 h-20 text-indigo-600 dark:text-indigo-400" />
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 0.8, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                  className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl"
                />
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-lg font-medium text-gray-700 dark:text-gray-300"
              >
                AI is crafting perfect project ideas for you...
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        {ideas.length > 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Download Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative group"
            >
              <div className="absolute -inset-0.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition duration-300"></div>
              <div className="relative flex justify-between items-center bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="space-y-1">
                  <p className="font-bold text-xl text-gray-800 dark:text-gray-200">
                    {ideas.length} Project Ideas Generated
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Generated on {metadata && new Date(metadata.generatedAt).toLocaleString()}
                  </p>
                </div>
                <motion.button
                  onClick={downloadPDF}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 flex items-center gap-2 shadow-lg shadow-green-500/25"
                >
                  <IconDownload className="w-5 h-5" />
                  Download PDF
                </motion.button>
              </div>
            </motion.div>

            {/* Ideas Grid */}
            <div className="grid gap-6">
              <AnimatePresence>
                {ideas.map((idea, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="relative group"
                  >
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-500"></div>
                    <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-2xl transition-all duration-300">
                      {/* Header */}
                      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-500 dark:via-purple-500 dark:to-pink-500 p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-2">
                            <span className="text-white/80 text-sm font-medium">
                              Project #{index + 1}
                            </span>
                            <h3 className="text-2xl font-bold text-white leading-tight">
                              {idea.projectTitle}
                            </h3>
                          </div>
                          <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getDifficultyColor(idea.difficultyLevel)}`}>
                            {idea.difficultyLevel}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-6 space-y-5">
                        {/* Description */}
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                          {idea.shortDescription}
                        </p>

                        {/* Real-world use case */}
                        <div className="bg-indigo-50 dark:bg-indigo-900/20 border-l-4 border-indigo-500 dark:border-indigo-400 p-4 rounded-r-lg">
                          <div className="flex items-start gap-3">
                            <IconRocket className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <h4 className="font-semibold text-indigo-900 dark:text-indigo-100 mb-1">
                                Real-World Use Case
                              </h4>
                              <p className="text-indigo-800 dark:text-indigo-200 text-sm leading-relaxed">
                                {idea.realWorldUseCase}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Time estimate */}
                        <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                            <IconClock className="w-4 h-4" />
                            <span className="text-sm font-medium">{idea.estimatedTime}</span>
                          </div>
                        </div>

                        {/* Required Skills */}
                        <div className="space-y-3">
                          <h4 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
                            <IconCode className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            Required Skills
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {idea.requiredSkills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-3 py-1.5 rounded-lg text-sm font-medium border border-purple-200 dark:border-purple-800"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Expandable Section */}
                        <motion.button
                          onClick={() => toggleCard(index)}
                          className="w-full flex items-center justify-between py-3 px-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        >
                          <span className="font-semibold text-gray-900 dark:text-gray-100">
                            {expandedCards.has(index) ? 'Show Less' : 'Show More Details'}
                          </span>
                          {expandedCards.has(index) ? (
                            <IconChevronUp className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                          ) : (
                            <IconChevronDown className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                          )}
                        </motion.button>

                        <AnimatePresence>
                          {expandedCards.has(index) && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3 }}
                              className="space-y-5 overflow-hidden"
                            >
                              {/* Key Features */}
                              <div className="space-y-3">
                                <h4 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
                                  <IconTarget className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                  Key Features
                                </h4>
                                <ul className="grid md:grid-cols-2 gap-3">
                                  {idea.keyFeatures.map((feature, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg"
                                    >
                                      <span className="text-green-500 dark:text-green-400 mt-0.5 flex-shrink-0">✓</span>
                                      <span>{feature}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Learning Outcomes */}
                              <div className="space-y-3">
                                <h4 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
                                  <IconBrain className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                  What You'll Learn
                                </h4>
                                <ul className="space-y-2">
                                  {idea.learningOutcomes.map((outcome, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-800"
                                    >
                                      <span className="text-blue-500 dark:text-blue-400 mt-0.5 flex-shrink-0">→</span>
                                      <span>{outcome}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {!loading && ideas.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700"
          >
            <motion.div
              animate={{
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
              }}
            >
              <IconBulb className="w-20 h-20 text-gray-400 dark:text-gray-600 mx-auto mb-6" />
            </motion.div>
            <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-3">
              No Ideas Generated Yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              Fill out the form above with your interests and skill level to generate personalized project ideas
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
