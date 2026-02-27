"use client";

import React from "react";
import { motion } from "framer-motion";
import { IconVs } from "@tabler/icons-react";

export default function ComparisonSlide({ title, leftTitle, rightTitle, leftItems = [], rightItems = [], colorScheme, isFullscreen }) {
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

        {/* Comparison */}
        <div className="flex-1 flex items-center gap-6">
          {/* Left Side */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex-1 h-full p-8 rounded-xl"
            style={{ background: `${colorScheme.primary}15`, border: `2px solid ${colorScheme.primary}` }}
          >
            <h3 className="text-3xl font-bold mb-6 text-center" style={{ color: colorScheme.primary }}>
              {leftTitle}
            </h3>
            <div className="space-y-4">
              {leftItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-3 h-3 rounded-full" style={{ background: colorScheme.primary }} />
                  <p className="text-xl" style={{ color: `${colorScheme.text}dd` }}>{item}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* VS Divider */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4, type: "spring" }}
            className="flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${colorScheme.primary}, ${colorScheme.secondary})` }}
          >
            <IconVs size={32} style={{ color: colorScheme.background }} />
          </motion.div>

          {/* Right Side */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex-1 h-full p-8 rounded-xl"
            style={{ background: `${colorScheme.secondary}15`, border: `2px solid ${colorScheme.secondary}` }}
          >
            <h3 className="text-3xl font-bold mb-6 text-center" style={{ color: colorScheme.secondary }}>
              {rightTitle}
            </h3>
            <div className="space-y-4">
              {rightItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-3 h-3 rounded-full" style={{ background: colorScheme.secondary }} />
                  <p className="text-xl" style={{ color: `${colorScheme.text}dd` }}>{item}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
