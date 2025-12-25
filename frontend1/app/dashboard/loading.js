"use client";

import { motion } from "framer-motion";
import { SiRoboflow } from "react-icons/si";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-neutral-900">
      <div className="relative w-20 h-20 flex items-center justify-center">
        <motion.div
          className="absolute w-16 h-16 border-4 border-gray-700 rounded-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        />
        <motion.div
          className="absolute w-16 h-16 border-4 border-transparent border-t-cyan-500 rounded-full"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            rotate: 360,
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "linear",
          }}
        />
        <motion.div
          className="text-cyan-500"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{
            scale: [0.5, 1, 0.5],
            opacity: [0.2, 1, 0.2],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <SiRoboflow size={28} />
        </motion.div>
      </div>
      <motion.p
        className="mt-6 text-lg text-gray-300"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        Loading your dashboard...
      </motion.p>
    </div>
  );
}
