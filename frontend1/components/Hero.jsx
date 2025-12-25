"use client";
import React, { useEffect, useRef, useState } from "react";
import { ThreeDMarqueeDemoSecond } from "./ThreeDMarqueeDemoSecond";
import { Spotlight } from "./ui/Spotlight";
import { SiRoboflow } from "react-icons/si";
import { motion } from "framer-motion";
import { FaArrowRight, FaPlayCircle } from "react-icons/fa";
import { X } from "lucide-react";

function Hero() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [animatedStats, setAnimatedStats] = useState({
    users: 0,
    successRate: 0,
    partners: 0
  });
  const statsRef = useRef(null);
  const statsAnimated = useRef(false);
  const [particles, setParticles] = useState([]);
  const [isMounted, setIsMounted] = useState(false);

  // Generate particles only on the client side after component mounts
  useEffect(() => {
    setIsMounted(true);
    
    // Generate random particles only on client-side
    const generatedParticles = Array.from({ length: 15 }).map((_, index) => ({
      id: index,
      size: Math.random() * 4 + 1,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      duration: Math.random() * 10 + 15,
      delay: Math.random() * 5,
    }));
    
    setParticles(generatedParticles);
  }, []);

  // Stats increment animation
  useEffect(() => {
    const handleScroll = () => {
      if (statsRef.current && !statsAnimated.current) {
        const rect = statsRef.current.getBoundingClientRect();
        const isVisible = rect.top <= window.innerHeight && rect.bottom >= 0;
        
        if (isVisible) {
          statsAnimated.current = true;
          
          // Animate users count from 0 to 10M+
          let usersCount = 0;
          const usersTarget = 10;
          const usersInterval = setInterval(() => {
            usersCount += 0.5;
            if (usersCount >= usersTarget) {
              clearInterval(usersInterval);
              setAnimatedStats(prev => ({ ...prev, users: usersTarget }));
            } else {
              setAnimatedStats(prev => ({ ...prev, users: usersCount }));
            }
          }, 50);
          
          // Animate success rate from 0 to 95%
          let rateCount = 0;
          const rateTarget = 95;
          const rateInterval = setInterval(() => {
            rateCount += 3;
            if (rateCount >= rateTarget) {
              clearInterval(rateInterval);
              setAnimatedStats(prev => ({ ...prev, successRate: rateTarget }));
            } else {
              setAnimatedStats(prev => ({ ...prev, successRate: rateCount }));
            }
          }, 40);
          
          // Animate partners from 0 to 50+
          let partnersCount = 0;
          const partnersTarget = 50;
          const partnersInterval = setInterval(() => {
            partnersCount += 2;
            if (partnersCount >= partnersTarget) {
              clearInterval(partnersInterval);
              setAnimatedStats(prev => ({ ...prev, partners: partnersTarget }));
            } else {
              setAnimatedStats(prev => ({ ...prev, partners: partnersCount }));
            }
          }, 60);
        }
      }
    };

    // Trigger animation on initial render and scroll
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="min-h-screen overflow-x-hidden">

      {/* Multiple Spotlights for dynamic lighting effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <Spotlight
          className="-top-40 left-0 md:-top-20 md:left-60"
          fill="white"
          size={500}
        />
        <Spotlight
          className="top-40 right-0 md:top-60 md:right-40"
          fill="white"
          size={400}
        />
        <Spotlight className="bottom-20 left-1/4" fill="white" size={300} />
      </div>
      
      {/* Render particles only on client-side */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="particles-container absolute inset-0">
          {isMounted && particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute rounded-full bg-white"
              style={{
                width: particle.size,
                height: particle.size,
                top: particle.top,
                left: particle.left,
                opacity: 0.07,
              }}
              animate={{
                y: [0, -100, 0],
                opacity: [0.03, 0.07, 0.03],
              }}
              transition={{
                duration: particle.duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: particle.delay,
              }}
            />
          ))}
        </div>
      </div>

      {/* Content container with proper z-index */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-10">
        <div className="container mx-auto flex flex-col items-center">
          {/* Main content section with staggered animations */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center justify-center pt-16 sm:pt-20 md:pt-24 lg:pt-32"
          >
            {/* Logo */}
            <EnhancedLogo />

            {/* Tagline with fade-in effect */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-4 sm:mt-6 max-w-2xl text-center text-sm sm:text-base md:text-lg text-gray-400 leading-relaxed px-2"
            >
              Reimagining education with AI that adapts, inspires, and evolves
              with every learner.
            </motion.p>

            {/* Call to action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="mt-8 sm:mt-10 md:mt-12 flex flex-col sm:flex-row items-center gap-3 md:gap-4"
            >
              {/* Primary CTA button with animated shimmer */}
              <button
                className="group relative flex h-12 sm:h-14 items-center overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-950"
                aria-label="Get Started"
              >
                <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#ffffff_0%,#aaaaaa_50%,#ffffff_100%)]" />
                <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-6 sm:px-8 py-1.5 text-sm sm:text-base font-semibold text-white backdrop-blur-3xl transition-all duration-300 group-hover:bg-opacity-80 gap-2">
                  Get Started
                  <FaArrowRight className="ml-1 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </button>

              {/* Secondary demo button */}
              <button
                onClick={() => setIsVideoModalOpen(true)}
                className="flex items-center gap-2 rounded-full border border-gray-700 bg-slate-900 bg-opacity-50 px-5 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-gray-200 transition-all duration-300 hover:bg-slate-800 hover:text-white backdrop-blur-sm mt-3 sm:mt-0"
                aria-label="Watch Demo"
              >
                <FaPlayCircle className="text-white" />
                Watch Demo
              </button>
            </motion.div>
          </motion.div>

          {/* Statistics and trust indicators with monochrome styling and increment animation */}
          <motion.div
            ref={statsRef}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.8 }}
            className="mt-12 sm:mt-14 md:mt-16 grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-8 text-center"
          >
            <div className="flex flex-col items-center">
              <span className="text-xl sm:text-2xl md:text-4xl font-bold text-white">
                {Math.floor(animatedStats.users)}M+
              </span>
              <span className="text-xs sm:text-sm md:text-base text-gray-400">
                Active Users
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-xl sm:text-2xl md:text-4xl font-bold text-white">
                {Math.floor(animatedStats.successRate)}%
              </span>
              <span className="text-xs sm:text-sm md:text-base text-gray-400">
                Success Rate
              </span>
            </div>
            <div className="flex flex-col items-center col-span-2 md:col-span-1 mt-3 md:mt-0">
              <span className="text-xl sm:text-2xl md:text-4xl font-bold text-white">
                {Math.floor(animatedStats.partners)}+
              </span>
              <span className="text-xs sm:text-sm md:text-base text-gray-400">
                Global Partners
              </span>
            </div>
          </motion.div>

          {/* 3D Marquee integration */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1 }}
            className="mt-10 sm:mt-12 md:mt-16 w-full overflow-hidden"
          >
            <ThreeDMarqueeDemoSecond />
          </motion.div>
        </div>
      </div>

      {/* Video modal with proper accessibility and UX */}
      {isVideoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-2 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsVideoModalOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
        >
          <div className="relative w-full max-w-xs sm:max-w-md md:max-w-2xl lg:max-w-4xl rounded-lg bg-slate-900 p-2">
            <button
              onClick={() => setIsVideoModalOpen(false)}
              className="absolute -right-2 -top-2 rounded-full bg-white p-1 text-black hover:bg-gray-200 transition-colors"
              aria-label="Close video"
            >
              <X size={16} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
            </button>
            <div className="aspect-video w-full rounded bg-slate-800 flex items-center justify-center">
              <p id="video-modal-title" className="text-xs sm:text-sm md:text-base text-gray-400">
                Demo Video Player
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

// Enhanced Logo component with performance optimization
export const EnhancedLogo = () => {
  const [shimmerPosition, setShimmerPosition] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Start shimmer animation
    intervalRef.current = setInterval(() => {
      setShimmerPosition((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 30);

    // Clean up interval on unmount
    return () => {
      clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="flex flex-col">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: "spring" }}
        className="flex items-center gap-2 sm:gap-3 justify-center"
      >
        <motion.div
          initial={{ rotate: -20 }}
          animate={{ rotate: 0 }}
          transition={{ duration: 0.8, type: "spring" }}
        >
          <SiRoboflow className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 text-gray-200 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]" />
        </motion.div>
        <h1
          className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-extrabold tracking-tight"
          style={{
            backgroundImage:
              "linear-gradient(120deg, #aaaaaa, #ffffff, #aaaaaa)",
            backgroundSize: "200% 100%",
            backgroundPosition: `${shimmerPosition}% 0%`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
            textShadow: "0 2px 20px rgba(255, 255, 255, 0.15)",
          }}
        >
          KALKI
        </h1>
      </motion.div>
    </div>
  );
};

export default Hero;
