"use client";

import React from "react";
import { motion } from "framer-motion";

export default function SectionSlide({ title, subtitle, colorScheme, isFullscreen }) {
  return (
    <div 
      className={`${isFullscreen ? 'w-screen h-screen' : 'w-full aspect-video max-w-5xl'} flex items-center justify-center p-12 rounded-2xl relative overflow-hidden`}
      style={{ 
        background: `linear-gradient(135deg, ${colorScheme.primary} 0%, ${colorScheme.secondary} 100%)`,
      }}
    >
      {/* Animated Background Circles */}
      <div className="absolute inset-0 overflow-hidden opacity-20">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-1/2 -left-1/2 w-full h-full rounded-full"
          style={{ background: colorScheme.background }}
        />
        <motion.div
          animate={{ scale: [1.2, 1, 1.2], rotate: [360, 180, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -bottom-1/2 -right-1/2 w-full h-full rounded-full"
          style={{ background: colorScheme.background }}
        />
      </div>

      <div className="text-center max-w-4xl relative z-10">
        <motion.h1 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="text-7xl md:text-9xl font-bold mb-6"
          style={{ color: colorScheme.background }}
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl"
            style={{ color: `${colorScheme.background}dd` }}
          >
            {subtitle}
          </motion.p>
        )}
      </div>
    </div>
  );
}
