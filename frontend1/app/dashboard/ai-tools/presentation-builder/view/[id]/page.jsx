"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconArrowLeft,
  IconDownload,
  IconShare,
  IconEdit,
  IconChevronLeft,
  IconChevronRight,
  IconMaximize,
  IconX,
} from "@tabler/icons-react";
import { toast } from 'react-toastify';
import { useAuth } from "@/contexts/AuthContext";
import SlideRenderer from "../../_components/SlideRenderer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api';

export default function PresentationViewer() {
  const params = useParams();
  const router = useRouter();
  const { backendToken } = useAuth();
  const [presentation, setPresentation] = useState(null);
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    fetchPresentation();
  }, [params.id]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentSlide, isFullscreen]);

  const fetchPresentation = async () => {
    try {
      const response = await fetch(`${API_URL}/presentations/${params.id}`, {
        headers: {
          'Authorization': `Bearer ${backendToken}`
        }
      });

      if (response.ok) {
        const { data } = await response.json();
        setPresentation(data);
        setSlides(data.slides || []);
      }
    } catch (error) {
      console.error('Error fetching presentation:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => Math.min(prev + 1, slides.length - 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => Math.max(prev - 1, 0));
  };

  const exportToPDF = async () => {
    // Will be implemented with html2canvas + jsPDF
    toast.info('PDF export coming soon!');
  };

  const sharePresentation = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (!presentation) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Presentation not found</h2>
          <button
            onClick={() => router.push('/dashboard/presentation-builder')}
            className="px-6 py-3 bg-cyan-500 text-white rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const ViewContent = () => (
    <div className={`${isFullscreen ? 'fixed inset-0 z-50' : 'relative'} bg-black`}>
      {/* Header */}
      {!isFullscreen && (
        <div className="bg-neutral-900 border-b border-neutral-800 p-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/dashboard/presentation-builder')}
                className="p-2 hover:bg-neutral-800 rounded-lg transition-colors"
              >
                <IconArrowLeft className="text-white" size={20} />
              </button>
              <div>
                <h1 className="text-xl font-bold text-white">{presentation.title}</h1>
                <p className="text-sm text-neutral-400">
                  {currentSlide + 1} / {slides.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push(`/dashboard/presentation-builder/editor/${presentation.id}`)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-400 rounded-lg transition-all"
              >
                <IconEdit size={18} />
                Edit
              </button>
              <button
                onClick={sharePresentation}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 text-blue-400 rounded-lg transition-all"
              >
                <IconShare size={18} />
                Share
              </button>
              <button
                onClick={exportToPDF}
                className="flex items-center gap-2 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-green-400 rounded-lg transition-all"
              >
                <IconDownload size={18} />
                Export PDF
              </button>
              <button
                onClick={() => setIsFullscreen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-400 rounded-lg transition-all"
              >
                <IconMaximize size={18} />
                Present
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide Display */}
      <div className="flex items-center justify-center" style={{ height: isFullscreen ? '100vh' : 'calc(100vh - 200px)' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full flex items-center justify-center p-8"
          >
            {slides[currentSlide] && (
              <SlideRenderer
                slide={slides[currentSlide]}
                colorScheme={presentation.color_scheme}
                isFullscreen={isFullscreen}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      <div className={`${isFullscreen ? 'absolute bottom-8' : 'relative'} left-0 right-0`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-neutral-900/90 backdrop-blur-sm border border-neutral-800 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-4">
              {/* Previous Button */}
              <button
                onClick={prevSlide}
                disabled={currentSlide === 0}
                className="p-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <IconChevronLeft className="text-white" size={24} />
              </button>

              {/* Slide Thumbnails */}
              <div className="flex-1 flex items-center gap-2 overflow-x-auto py-2">
                {slides.map((slide, index) => (
                  <button
                    key={slide.id}
                    onClick={() => setCurrentSlide(index)}
                    className={`flex-shrink-0 w-32 h-20 rounded-lg border-2 transition-all ${currentSlide === index
                        ? 'border-cyan-500 bg-cyan-500/20'
                        : 'border-neutral-700 bg-neutral-800 hover:border-neutral-600'
                      }`}
                  >
                    <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
                      Slide {index + 1}
                    </div>
                  </button>
                ))}
              </div>

              {/* Next Button */}
              <button
                onClick={nextSlide}
                disabled={currentSlide === slides.length - 1}
                className="p-3 bg-neutral-800 hover:bg-neutral-700 rounded-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <IconChevronRight className="text-white" size={24} />
              </button>
            </div>

            {/* Slide Counter */}
            <div className="text-center mt-2">
              <span className="text-sm text-neutral-400">
                Slide {currentSlide + 1} of {slides.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Exit Button */}
      {isFullscreen && (
        <button
          onClick={() => setIsFullscreen(false)}
          className="fixed top-4 right-4 z-50 p-3 bg-neutral-900/90 hover:bg-neutral-800 rounded-xl transition-colors"
        >
          <IconX className="text-white" size={24} />
        </button>
      )}
    </div>
  );

  return <ViewContent />;
}

