"use client";

import React from "react";
import { motion } from "framer-motion";
import { IconCheck } from "@tabler/icons-react";

export default function ContentSlide({ title, bullets = [], content, colorScheme, isFullscreen }) {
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
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="text-5xl font-bold mb-8 pb-4 border-b-4"
          style={{ 
            color: colorScheme.text,
            borderColor: colorScheme.primary
          }}
        >
          {title}
        </motion.h2>

        {/* Content */}
        {content && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-2xl mb-6"
            style={{ color: `${colorScheme.text}cc` }}
          >
            {content}
          </motion.p>
        )}

        {/* Bullets */}
        {bullets && bullets.length > 0 && (
          <div className="flex-1 flex flex-col justify-center space-y-6">
            {bullets.map((bullet, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="flex items-start gap-4"
              >
                <div 
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1"
                  style={{ background: `linear-gradient(135deg, ${colorScheme.primary}, ${colorScheme.secondary})` }}
                >
                  <IconCheck size={20} style={{ color: colorScheme.background }} />
                </div>
                <p className="text-2xl flex-1" style={{ color: `${colorScheme.text}dd` }}>
                  {bullet}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
