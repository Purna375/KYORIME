"use client";

import React from "react";
import { motion } from "framer-motion";
import { IconArrowLeft, IconPresentation } from "@tabler/icons-react";
import Link from "next/link";
import { useParams } from "next/navigation";

function EditPresentation() {
  const params = useParams();
  const presentationId = params.id;

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <IconPresentation size={80} className="text-cyan-400 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4">Presentation Editor</h1>
        <p className="text-gray-400 mb-8">
          Edit presentation ID: {presentationId}
        </p>
        <p className="text-gray-500 mb-8">
          Editor interface coming soon with slide editing, AI regeneration, and more!
        </p>
        <Link href="/dashboard/ai-tools/presentation-builder">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-semibold flex items-center space-x-2 mx-auto"
          >
            <IconArrowLeft size={20} />
            <span>Back to Presentations</span>
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
}

export default EditPresentation;
