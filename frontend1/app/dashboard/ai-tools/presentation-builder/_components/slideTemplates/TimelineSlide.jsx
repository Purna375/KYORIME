"use client";

import React from "react";
import { motion } from "framer-motion";
import { IconCircleCheck } from "@tabler/icons-react";

export default function TimelineSlide({ title, events = [], colorScheme, isFullscreen }) {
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
          className="text-5xl font-bold mb-12 text-center"
          style={{ color: colorScheme.text }}
        >
          {title}
        </motion.h2>

        {/* Timeline */}
        <div className="flex-1 relative">
          {/* Timeline Line */}
          <motion.div 
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.3, duration: 1 }}
            className="absolute top-1/2 left-0 right-0 h-1 transform -translate-y-1/2"
            style={{ background: `linear-gradient(90deg, ${colorScheme.primary}, ${colorScheme.secondary})` }}
          />

          {/* Timeline Events */}
          <div className="relative h-full flex items-center justify-around">
            {events.map((event, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.2 }}
                className="flex flex-col items-center"
              >
                {/* Icon */}
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg"
                  style={{ background: `linear-gradient(135deg, ${colorScheme.primary}, ${colorScheme.secondary})` }}
                >
                  <IconCircleCheck size={32} style={{ color: colorScheme.background }} />
                </div>

                {/* Year/Date */}
                {event.date && (
                  <p className="text-2xl font-bold mb-2" style={{ color: colorScheme.primary }}>
                    {event.date}
                  </p>
                )}

                {/* Title */}
                <p className="text-xl font-semibold text-center max-w-xs" style={{ color: colorScheme.text }}>
                  {event.title || event}
                </p>

                {/* Description */}
                {event.description && (
                  <p className="text-sm text-center max-w-xs mt-2" style={{ color: `${colorScheme.text}99` }}>
                    {event.description}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
