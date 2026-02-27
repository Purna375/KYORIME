"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    IconAlertTriangle,
    IconCheck,
    IconInfoCircle,
    IconX
} from "@tabler/icons-react";

const AlertDialog = ({
    isOpen,
    onClose,
    title,
    message,
    type = "info", // info, success, error, warning
    onConfirm,
    confirmText = "Confirm",
    cancelText = "Cancel"
}) => {
    const getIcon = () => {
        switch (type) {
            case "success": return <IconCheck size={24} className="text-green-500" />;
            case "error": return <IconX size={24} className="text-red-500" />;
            case "warning": return <IconAlertTriangle size={24} className="text-amber-500" />;
            default: return <IconInfoCircle size={24} className="text-cyan-500" />;
        }
    };

    const getButtonColor = () => {
        switch (type) {
            case "success": return "from-green-500 to-emerald-600 shadow-green-500/20";
            case "error": return "from-red-500 to-rose-600 shadow-red-500/20";
            case "warning": return "from-amber-500 to-orange-600 shadow-amber-500/20";
            default: return "from-cyan-500 to-blue-600 shadow-cyan-500/20";
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Dialog Container */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative bg-neutral-900 border border-neutral-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
                    >
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-xl bg-neutral-800 shrink-0 ${type === 'danger' ? 'text-red-500' : ''}`}>
                                {getIcon()}
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                                <p className="text-gray-400 mb-6 leading-relaxed">
                                    {message}
                                </p>

                                <div className="flex justify-end gap-3">
                                    {onConfirm ? (
                                        <>
                                            <button
                                                onClick={onClose}
                                                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-neutral-800 transition-colors"
                                            >
                                                {cancelText}
                                            </button>
                                            <motion.button
                                                onClick={() => {
                                                    onConfirm();
                                                    onClose();
                                                }}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                className={`px-5 py-2 rounded-lg text-sm font-bold text-white shadow-lg bg-gradient-to-r ${getButtonColor()}`}
                                            >
                                                {confirmText}
                                            </motion.button>
                                        </>
                                    ) : (
                                        <motion.button
                                            onClick={onClose}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            className={`px-5 py-2 rounded-lg text-sm font-bold text-white shadow-lg bg-gradient-to-r ${getButtonColor()}`}
                                        >
                                            Close
                                        </motion.button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default AlertDialog;
