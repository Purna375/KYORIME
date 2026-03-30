"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconPlus,
  IconEye,
  IconTrash,
  IconDownload,
  IconShare,
  IconSparkles,
  IconEdit,
  IconClock,
} from "@tabler/icons-react";
import { toast } from 'react-toastify';
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import CreatePresentationDialog from "./_components/CreatePresentationDialog";
import PresentationCard from "./_components/PresentationCard";
import ConfirmationModal from "@/components/ui/ConfirmationModal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api';

export default function PresentationBuilderPage() {
  const { backendToken } = useAuth();
  const router = useRouter();
  const [presentations, setPresentations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState(null);

  useEffect(() => {
    fetchPresentations();
  }, [backendToken]);

  const fetchPresentations = async () => {
    if (!backendToken) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/presentations`, {
        headers: {
          'Authorization': `Bearer ${backendToken}`
        }
      });

      if (response.ok) {
        const { data } = await response.json();
        setPresentations(data || []);
      }
    } catch (error) {
      console.error('Error fetching presentations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePresentation = async (formData) => {
    try {
      const response = await fetch(`${API_URL}/presentations/generate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${backendToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create presentation');
      }

      const { data } = await response.json();

      // Navigate to editor
      router.push(`/dashboard/presentation-builder/editor/${data.presentationId}`);
    } catch (error) {
      console.error('Error creating presentation:', error);
      toast.error(`Failed to create presentation: ${error.message}`);
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteConfirmationId(id);
  };

  const confirmDeletePresentation = async () => {
    if (!deleteConfirmationId) return;
    const id = deleteConfirmationId;

    try {
      const response = await fetch(`${API_URL}/presentations/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${backendToken}`
        }
      });

      if (response.ok) {
        setPresentations(presentations.filter(p => p.id !== id));
      }
    } catch (error) {
      console.error('Error deleting presentation:', error);
      toast.error("Failed to delete presentation");
    } finally {
      setDeleteConfirmationId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 via-neutral-950 to-black p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <IconSparkles className="text-cyan-400" size={40} />
                AI Presentation Builder
              </h1>
              <p className="text-neutral-400 text-lg">
                Turn your ideas into stunning slide decks with AI
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowCreateDialog(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-cyan-500/50 transition-shadow"
            >
              <IconPlus size={20} />
              Create Presentation
            </motion.button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-gradient-to-br from-cyan-900/20 to-blue-900/20 border border-cyan-500/20 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <IconSparkles className="text-cyan-400" size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{presentations.length}</p>
                  <p className="text-neutral-400 text-sm">Total Presentations</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/20 border border-purple-500/20 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <IconEdit className="text-purple-400" size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {presentations.filter(p => !p.completed_at).length}
                  </p>
                  <p className="text-neutral-400 text-sm">In Progress</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border border-green-500/20 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <IconDownload className="text-green-400" size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {presentations.filter(p => p.completed_at).length}
                  </p>
                  <p className="text-neutral-400 text-sm">Completed</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Presentations Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
          </div>
        ) : presentations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <IconSparkles className="mx-auto text-neutral-600 mb-4" size={64} />
            <h3 className="text-2xl font-bold text-neutral-400 mb-2">
              No presentations yet
            </h3>
            <p className="text-neutral-500 mb-6">
              Create your first AI-powered presentation
            </p>
            <button
              onClick={() => setShowCreateDialog(true)}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-shadow"
            >
              Get Started
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {presentations.map((presentation, index) => (
              <PresentationCard
                key={presentation.id}
                presentation={presentation}
                index={index}
                onDelete={handleDeleteClick}
                onView={(id) => router.push(`/dashboard/presentation-builder/view/${id}`)}
                onEdit={(id) => router.push(`/dashboard/presentation-builder/editor/${id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Dialog */}
      <CreatePresentationDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreate={handleCreatePresentation}
      />

      <ConfirmationModal
        isOpen={!!deleteConfirmationId}
        title="Delete Presentation?"
        message="Are you sure you want to delete this presentation? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDeletePresentation}
        onCancel={() => setDeleteConfirmationId(null)}
        isDangerous={true}
      />
    </div>
  );
}

