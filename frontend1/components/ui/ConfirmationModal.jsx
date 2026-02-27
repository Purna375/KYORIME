import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconAlertTriangle, IconCheck, IconX } from "@tabler/icons-react";

export default function ConfirmationModal({
    isOpen,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    isDangerous = false,
}) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onCancel}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="flex items-center gap-4 mb-4">
                                <div
                                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${isDangerous ? "bg-red-500/20 text-red-500" : "bg-cyan-500/20 text-cyan-500"
                                        }`}
                                >
                                    {isDangerous ? <IconAlertTriangle size={24} /> : <IconCheck size={24} />}
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white">{title}</h3>
                                </div>
                            </div>

                            {typeof message === 'string' ? (
                                <p className="text-gray-400 mb-6">{message}</p>
                            ) : (
                                <div className="text-gray-400 mb-6">{message}</div>
                            )}

                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={onCancel}
                                    className="px-4 py-2 rounded-lg bg-neutral-800 text-gray-300 hover:bg-neutral-700 hover:text-white transition-colors font-medium"
                                >
                                    {cancelText}
                                </button>
                                <button
                                    onClick={onConfirm}
                                    className={`px-4 py-2 rounded-lg text-white font-medium transition-colors ${isDangerous
                                        ? "bg-red-600 hover:bg-red-700"
                                        : "bg-cyan-600 hover:bg-cyan-700"
                                        }`}
                                >
                                    {confirmText}
                                </button>
                            </div>
                        </div>

                        {/* Animated border gradient */}
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
