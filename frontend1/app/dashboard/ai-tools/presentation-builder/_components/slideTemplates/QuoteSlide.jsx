"use client";

import React from "react";
import { motion } from "framer-motion";
import { IconQuote } from "@tabler/icons-react";

export default function QuoteSlide({ quote, author, role, colorScheme, isFullscreen }) {
  return (
    <div 
      className={`${isFullscreen ? 'w-screen h-screen' : 'w-full aspect-video max-w-5xl'} flex items-center justify-center p-12 rounded-2xl relative overflow-hidden`}
      style={{ 
        background: `linear-gradient(135deg, ${colorScheme.background} 0%, ${colorScheme.accent}20 100%)`,
        border: `1px solid ${colorScheme.accent}30`
      }}
    >
      {/* Background Quote Icon */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 opacity-5">
        <IconQuote size={400} style={{ color: colorScheme.accent }} />
      </div>

      <div className="max-w-4xl text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <IconQuote 
            size={64} 
            className="mx-auto mb-6"
            style={{ color: colorScheme.accent }} 
          />
          <blockquote className="text-4xl md:text-5xl font-serif italic mb-8 leading-relaxed" style={{ color: colorScheme.text }}>
            "{quote}"
          </blockquote>
          {author && (
            <div className="mt-8">
              <p className="text-2xl font-bold" style={{ color: colorScheme.accent }}>
                — {author}
              </p>
              {role && (
                <p className="text-xl mt-2" style={{ color: `${colorScheme.text}99` }}>
                  {role}
                </p>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
