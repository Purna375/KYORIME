"use client";
import React, { useEffect, useRef, useState } from "react";
import { FaArrowRight, FaPlayCircle } from "react-icons/fa";
import { X, Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
import { Spotlight } from "./ui/Spotlight";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

// Dynamically import heavy 3D background with no SSR to unblock initial paint
const Galaxy = dynamic(() => import("./Galaxy"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-slate-950" />
});

function Hero() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const router = useRouter();

  // Cleaned up stats logic - removed unused state if purely visual or kept simple
  // Keeping the simplified version for brevity given the task focus is performance

  const handleGetStarted = () => {
    setIsNavigating(true);
    router.push("/dashboard");
  };

  return (
    <section className="min-h-screen relative bg-slate-950 overflow-hidden flex flex-col isolate">
      {/* Galaxy Background - absolute and covers EVERYTHING */}
      <Galaxy
        className="absolute inset-0 z-0"
        mouseRepulsion
        mouseInteraction
        density={0.6}
        glowIntensity={0.2}
        saturation={0}
        hueShift={140}
        twinkleIntensity={0.3}
        rotationSpeed={0.05}
        repulsionStrength={2.5}
        autoCenterRepulsion={0}
        starSpeed={0.8}
        speed={1}
      />

      {/* Animated Spotlight effects */}
      <Spotlight
        gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(240, 100%, 78%, .07) 0, hsla(240, 100%, 45%, .025) 50%, hsla(240, 100%, 35%, 0) 80%)"
        gradientSecond="radial-gradient(50% 50% at 50% 50%, hsla(240, 100%, 75%, .05) 0, hsla(240, 100%, 45%, .025) 80%, transparent 100%)"
        gradientThird="radial-gradient(50% 50% at 50% 50%, hsla(240, 100%, 72%, .035) 0, hsla(240, 100%, 40%, .025) 80%, transparent 100%)"
        translateY={-350}
        width={560}
        height={1380}
        smallWidth={240}
        duration={7}
        xOffset={100}
      />

      {/* Content container with proper z-index and pointer-events handling */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-10 pointer-events-none">
        <div className="container mx-auto flex flex-col items-center pointer-events-auto">
          {/* Main content section with staggered animations */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center justify-center pt-24 sm:pt-28 md:pt-36 lg:pt-28"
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
              The ultimate AI-powered career launchpad for modern engineering talent.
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
                onClick={handleGetStarted}
                disabled={isNavigating}
                className="group relative flex h-12 sm:h-14 items-center overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-950 cursor-pointer disabled:opacity-80 disabled:cursor-wait"
                aria-label="Get Started"
              >
                <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#ffffff_0%,#aaaaaa_50%,#ffffff_100%)]" />
                <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-6 sm:px-8 py-1.5 text-sm sm:text-base font-semibold text-white backdrop-blur-3xl transition-all duration-300 group-hover:bg-opacity-80 gap-2">
                  {isNavigating ? (
                    <>
                      <Loader2 className="animate-spin w-5 h-5" />
                      Loading...
                    </>
                  ) : (
                    <>
                      Get Started
                      <FaArrowRight className="ml-1 transition-transform duration-300 group-hover:translate-x-1" />
                    </>
                  )}
                </span>
              </button>

              {/* Secondary demo button */}
              <button
                onClick={() => setIsVideoModalOpen(true)}
                className="group flex h-12 sm:h-14 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 sm:px-8 py-1.5 text-sm sm:text-base font-medium text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/30 cursor-pointer"
                aria-label="Watch Demo"
              >
                <FaPlayCircle className="text-white" />
                Watch Demo
              </button>
            </motion.div>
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

// Enhanced Logo component with performance optimization (Pure CSS Animation)
export const EnhancedLogo = () => {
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
          <img
            src="/logo.png"
            alt="Kyorime (きょりめ) Logo"
            className="w-20 h-20 sm:w-28 sm:h-28 md:w-36 md:h-36 lg:w-44 lg:h-44 object-contain drop-shadow-[0_0_25px_rgba(255,255,255,0.3)]"
          />
        </motion.div>
        <h1
          className="text-4xl sm:text-5xl md:text-7xl lg:text-[8rem] font-bold tracking-tighter animate-text-shimmer leading-none"
          style={{
            backgroundImage: "linear-gradient(to bottom, #ffffff 20%, #94a3b8 100%)",
            backgroundSize: "200% 100%",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
            fontFamily: 'var(--font-geist-sans), "Inter", system-ui, sans-serif',
            fontWeight: 800,
            textTransform: 'uppercase',
            filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.2))',
            letterSpacing: '-0.04em',
          }}
        >
          Kyorime
        </h1>
      </motion.div>
    </div>
  );
};

export default Hero;
