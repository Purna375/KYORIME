"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  IconEye,
  IconEdit,
  IconTrash,
  IconDownload,
  IconShare,
  IconClock,
  IconFileText,
} from "@tabler/icons-react";

export default function PresentationCard({ presentation, index, onDelete, onView, onEdit }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getThemeGradient = (theme) => {
    const themes = {
      professional: "from-blue-900/20 to-cyan-900/20 border-blue-500/20",
      creative: "from-purple-900/20 to-pink-900/20 border-purple-500/20",
      minimal: "from-green-900/20 to-emerald-900/20 border-green-500/20",
    };
    return themes[theme] || themes.professional;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      className={`bg-gradient-to-br ${getThemeGradient(presentation.theme || 'professional')} border rounded-2xl p-6 cursor-pointer group relative overflow-hidden`}
    >
      {/* Background Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Content */}
      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">
              {presentation.title}
            </h3>
            {presentation.description && (
              <p className="text-neutral-400 text-sm line-clamp-2">
                {presentation.description}
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 mb-4 text-sm text-neutral-400">
          <div className="flex items-center gap-1">
            <IconFileText size={16} />
            <span>{presentation.slide_count || 0} slides</span>
          </div>
          <div className="flex items-center gap-1">
            <IconClock size={16} />
            <span>{formatDate(presentation.created_at)}</span>
          </div>
        </div>

        {/* Theme Badge */}
        <div className="mb-4">
          <span className="px-3 py-1 bg-neutral-800/50 border border-neutral-700 rounded-full text-xs text-neutral-300 capitalize">
            {presentation.theme || 'professional'}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onView(presentation.id);
            }}
            className="flex-1 px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-400 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
          >
            <IconEye size={16} />
            View
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onEdit(presentation.id);
            }}
            className="flex-1 px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-400 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
          >
            <IconEdit size={16} />
            Edit
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(presentation.id);
            }}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 rounded-lg font-medium transition-all"
          >
            <IconTrash size={16} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
