"use client";

import React from "react";
import { motion } from "framer-motion";

export default function TwoColumnSlide({ title, leftContent, rightContent, leftBullets = [], rightBullets = [], colorScheme, isFullscreen }) {
  return (
    <div 
      className={`${isFullscreen ? 'w-screen h-screen' : 'w-full aspect-video max-w-5xl'} p-12 rounded-2xl`}
      style={{ 
        background: `linear-gradient(135deg, ${colorScheme.background} 0%, ${colorScheme.primary}10 100%)`,
        border: `1px solid ${colorScheme.primary}30`
      }}
    >
      <div className="h-full flex flex-col">
        {/* Title */}
        <motion.h2 
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-5xl font-bold mb-8 text-center"
          style={{ color: colorScheme.text }}
        >
          {title}
        </motion.h2>

        {/* Two Columns */}
        <div className="flex-1 grid grid-cols-2 gap-8">
          {/* Left Column */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="p-8 rounded-xl"
            style={{ background: `${colorScheme.primary}15`, border: `1px solid ${colorScheme.primary}30` }}
          >
            {leftContent && (
              <p className="text-xl mb-4" style={{ color: `${colorScheme.text}cc` }}>
                {leftContent}
              </p>
            )}
            {leftBullets.map((bullet, index) => (
              <div key={index} className="flex items-start gap-3 mb-3">
                <div className="w-2 h-2 rounded-full mt-3" style={{ background: colorScheme.primary }} />
                <p className="text-lg" style={{ color: `${colorScheme.text}dd` }}>{bullet}</p>
              </div>
            ))}
          </motion.div>

          {/* Right Column */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="p-8 rounded-xl"
            style={{ background: `${colorScheme.secondary}15`, border: `1px solid ${colorScheme.secondary}30` }}
          >
            {rightContent && (
              <p className="text-xl mb-4" style={{ color: `${colorScheme.text}cc` }}>
                {rightContent}
              </p>
            )}
            {rightBullets.map((bullet, index) => (
              <div key={index} className="flex items-start gap-3 mb-3">
                <div className="w-2 h-2 rounded-full mt-3" style={{ background: colorScheme.secondary }} />
                <p className="text-lg" style={{ color: `${colorScheme.text}dd` }}>{bullet}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
