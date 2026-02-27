"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { IconArrowLeft, IconEdit, IconWorld, IconDownload } from "@tabler/icons-react";
import { toast } from 'react-toastify';

export default function PortfolioPreview() {
  const params = useParams();
  const router = useRouter();
  const iframeRef = useRef(null);

  const [portfolio, setPortfolio] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load portfolio data from localStorage
  useEffect(() => {
    if (params.id) {
      const portfolioData = localStorage.getItem(`portfolio_${params.id}`);
      if (portfolioData) {
        try {
          const data = JSON.parse(portfolioData);
          setPortfolio(data);
        } catch (error) {
          console.error('Error loading portfolio:', error);
        }
      }
      setIsLoading(false);
    }
  }, [params.id]);

  // Update iframe with portfolio code
  useEffect(() => {
    if (portfolio?.code && iframeRef.current) {
      const { html, css, js } = portfolio.code;
      const fullHTML = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Portfolio Preview</title>
          <style>${css}</style>
        </head>
        <body>
          ${html}
          <script>${js}</script>
        </body>
        </html>
      `;

      const doc = iframeRef.current.contentDocument;
      doc.open();
      doc.write(fullHTML);
      doc.close();
    }
  }, [portfolio]);

  if (isLoading) {
    return (
      <div className="h-screen bg-neutral-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading preview...</div>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="h-screen bg-neutral-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-white text-2xl mb-4">Portfolio not found</h1>
          <button
            onClick={() => router.push("/dashboard/ai-tools/portfolio-builder")}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Back to Portfolios
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-neutral-900 flex flex-col">
      {/* Top Bar */}
      <div className="bg-neutral-800 border-b border-neutral-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="text-gray-400 hover:text-white transition-colors flex items-center gap-2"
          >
            <IconArrowLeft size={20} />
            Back
          </button>
          <div>
            <h1 className="text-lg font-bold text-white">Portfolio Preview</h1>
            <p className="text-sm text-gray-400">ID: {params.id}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            onClick={() => router.push(`/dashboard/ai-tools/portfolio-builder/editor/${params.id}`)}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <IconEdit size={18} />
            Edit Portfolio
          </motion.button>

          <motion.button
            onClick={() => toast.info("Publishing feature coming soon!")}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <IconWorld size={18} />
            Publish
          </motion.button>
        </div>
      </div>

      {/* Preview Frame */}
      <div className="flex-1 bg-white overflow-hidden">
        <iframe
          ref={iframeRef}
          className="w-full h-full border-0"
          title="Portfolio Preview"
          sandbox="allow-scripts allow-same-origin"
        />
      </div>
    </div>
  );
}
