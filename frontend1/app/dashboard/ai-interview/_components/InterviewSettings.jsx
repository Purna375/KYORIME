"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconX,
  IconMicrophone,
  IconVideo,
  IconSettings,
  IconCheck,
  IconDeviceDesktop,
  IconVolume,
} from "@tabler/icons-react";

const InterviewSettings = ({ isOpen, onClose, stream }) => {
  const [selectedMic, setSelectedMic] = useState("default");
  const [selectedCamera, setSelectedCamera] = useState("default");
  const [micVolume, setMicVolume] = useState(80);

  // Mock devices (in production, use navigator.mediaDevices.enumerateDevices())
  const microphones = [
    { id: "default", label: "Default Microphone" },
    { id: "mic1", label: "Built-in Microphone" },
    { id: "mic2", label: "External USB Microphone" },
  ];

  const cameras = [
    { id: "default", label: "Default Camera" },
    { id: "cam1", label: "Built-in Camera" },
    { id: "cam2", label: "External Webcam" },
  ];

  const handleSaveSettings = () => {
    // In production, apply device changes here
    console.log("Settings saved:", { selectedMic, selectedCamera, micVolume });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="relative w-full max-w-lg mx-4 bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl shadow-2xl border border-cyan-500/20"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-neutral-800/50 hover:bg-neutral-700/50 text-white transition-colors"
          >
            <IconX size={20} />
          </button>

          {/* Header */}
          <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 p-6 border-b border-cyan-500/20">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-cyan-500/20 rounded-xl">
                <IconSettings className="text-cyan-400" size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Interview Settings</h2>
                <p className="text-neutral-400 text-sm mt-1">
                  Configure your audio and video devices
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Microphone Selection */}
            <div>
              <label className="flex items-center gap-2 text-white font-semibold mb-3">
                <IconMicrophone size={20} className="text-cyan-400" />
                Microphone
              </label>
              <div className="space-y-2">
                {microphones.map((mic) => (
                  <button
                    key={mic.id}
                    onClick={() => setSelectedMic(mic.id)}
                    className={`w-full px-4 py-3 rounded-xl text-left transition-all ${
                      selectedMic === mic.id
                        ? "bg-cyan-600/20 border-2 border-cyan-500 text-white"
                        : "bg-neutral-800/50 border-2 border-neutral-700 text-neutral-400 hover:border-cyan-500/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{mic.label}</span>
                      {selectedMic === mic.id && (
                        <IconCheck className="text-cyan-400" size={20} />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Microphone Volume */}
            <div>
              <label className="flex items-center gap-2 text-white font-semibold mb-3">
                <IconVolume size={20} className="text-cyan-400" />
                Microphone Volume: {micVolume}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={micVolume}
                onChange={(e) => setMicVolume(Number(e.target.value))}
                className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, #06B6D4 0%, #06B6D4 ${micVolume}%, #404040 ${micVolume}%, #404040 100%)`,
                }}
              />
            </div>

            {/* Camera Selection */}
            <div>
              <label className="flex items-center gap-2 text-white font-semibold mb-3">
                <IconVideo size={20} className="text-cyan-400" />
                Camera
              </label>
              <div className="space-y-2">
                {cameras.map((camera) => (
                  <button
                    key={camera.id}
                    onClick={() => setSelectedCamera(camera.id)}
                    className={`w-full px-4 py-3 rounded-xl text-left transition-all ${
                      selectedCamera === camera.id
                        ? "bg-cyan-600/20 border-2 border-cyan-500 text-white"
                        : "bg-neutral-800/50 border-2 border-neutral-700 text-neutral-400 hover:border-cyan-500/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{camera.label}</span>
                      {selectedCamera === camera.id && (
                        <IconCheck className="text-cyan-400" size={20} />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <IconDeviceDesktop className="text-cyan-400 flex-shrink-0 mt-0.5" size={20} />
                <div className="text-sm text-neutral-300">
                  <p className="font-semibold text-white mb-1">Note:</p>
                  <p>
                    Changes will take effect immediately. Make sure your devices are
                    properly connected before starting the interview.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-cyan-500/20 flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl font-medium transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveSettings}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-cyan-500/20"
            >
              Save Settings
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default InterviewSettings;
