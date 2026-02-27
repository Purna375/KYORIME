"use client";

import React from "react";
import { motion } from "framer-motion";
import { IconHeart, IconMail, IconBrandLinkedin, IconBrandTwitter } from "@tabler/icons-react";

export default function ThankYouSlide({ title = "Thank You!", message, contact, colorScheme, isFullscreen }) {
  return (
    <div 
      className={`${isFullscreen ? 'w-screen h-screen' : 'w-full aspect-video max-w-5xl'} flex items-center justify-center p-12 rounded-2xl relative overflow-hidden`}
      style={{ 
        background: `linear-gradient(135deg, ${colorScheme.primary} 0%, ${colorScheme.secondary} 100%)`,
      }}
    >
      {/* Animated Hearts */}
      <div className="absolute inset-0 overflow-hidden opacity-10">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [-100, 1000],
              x: [Math.random() * 100 - 50, Math.random() * 100 - 50],
              scale: [0, 1, 0],
              rotate: [0, 360]
            }}
            transition={{
              duration: 5 + Math.random() * 3,
              repeat: Infinity,
              delay: i * 0.5
            }}
            className="absolute"
            style={{ left: `${Math.random() * 100}%`, top: 0 }}
          >
            <IconHeart size={48} style={{ color: colorScheme.background }} />
          </motion.div>
        ))}
      </div>

      <div className="text-center max-w-4xl relative z-10">
        <motion.h1 
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
          className="text-7xl md:text-9xl font-bold mb-8"
          style={{ color: colorScheme.background }}
        >
          {title}
        </motion.h1>

        {message && (
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl mb-12"
            style={{ color: `${colorScheme.background}dd` }}
          >
            {message}
          </motion.p>
        )}

        {/* Contact Info */}
        {contact && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center gap-6"
          >
            {contact.email && (
              <a 
                href={`mailto:${contact.email}`}
                className="flex items-center gap-2 px-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all backdrop-blur-sm"
                style={{ color: colorScheme.background }}
              >
                <IconMail size={24} />
                {contact.email}
              </a>
            )}
            {contact.linkedin && (
              <a 
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all"
                style={{ color: colorScheme.background }}
              >
                <IconBrandLinkedin size={28} />
              </a>
            )}
            {contact.twitter && (
              <a 
                href={contact.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-all"
                style={{ color: colorScheme.background }}
              >
                <IconBrandTwitter size={28} />
              </a>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
