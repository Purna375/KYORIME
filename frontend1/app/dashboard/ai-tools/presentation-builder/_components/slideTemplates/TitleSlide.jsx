"use client";

import React from "react";
import { motion } from "framer-motion";

export default function TitleSlide({ title, subtitle, colorScheme, isFullscreen }) {
  return (
    <div 
      className={`${isFullscreen ? 'w-screen h-screen' : 'w-full aspect-video max-w-5xl'} flex items-center justify-center p-12 rounded-2xl`}
      style={{ 
        background: `linear-gradient(135deg, ${colorScheme.background} 0%, ${colorScheme.primary}20 100%)`,
        border: `1px solid ${colorScheme.primary}30`
      }}
    >
      <div className="text-center max-w-4xl">
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-6xl md:text-8xl font-bold mb-6"
          style={{ color: colorScheme.text }}
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-2xl md:text-3xl"
            style={{ color: `${colorScheme.text}99` }}
          >
            {subtitle}
          </motion.p>
        )}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="w-32 h-1 mx-auto mt-8 rounded-full"
          style={{ background: `linear-gradient(90deg, ${colorScheme.primary}, ${colorScheme.secondary})` }}
        />
      </div>
    </div>
  );
}
