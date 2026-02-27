"use client";

import React from "react";
import { motion } from "framer-motion";

export default function ImageSlide({ title, content, imageUrl, imagePrompt, colorScheme, isFullscreen, imagePosition = 'right' }) {
  const displayImage = imageUrl || (imagePrompt ? `https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=800&height=600` : null);

  return (
    <div 
      className={`${isFullscreen ? 'w-screen h-screen' : 'w-full aspect-video max-w-5xl'} p-12 rounded-2xl`}
      style={{ 
        background: `linear-gradient(135deg, ${colorScheme.background} 0%, ${colorScheme.primary}10 100%)`,
        border: `1px solid ${colorScheme.primary}30`
      }}
    >
      <div className={`h-full flex gap-8 ${imagePosition === 'left' ? 'flex-row-reverse' : ''}`}>
        {/* Content */}
        <div className="flex-1 flex flex-col justify-center">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl font-bold mb-6"
            style={{ color: colorScheme.text }}
          >
            {title}
          </motion.h2>
          {content && (
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-2xl leading-relaxed"
              style={{ color: `${colorScheme.text}cc` }}
            >
              {content}
            </motion.p>
          )}
        </div>

        {/* Image */}
        {displayImage && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="flex-1 rounded-2xl overflow-hidden shadow-2xl"
            style={{ border: `2px solid ${colorScheme.primary}40` }}
          >
            <img 
              src={displayImage} 
              alt={title}
              className="w-full h-full object-cover"
            />
          </motion.div>
        )}
      </div>
    </div>
  );
}
