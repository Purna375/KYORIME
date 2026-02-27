"use client";
import { motion } from "framer-motion";
import { FaLocationArrow, FaPlayCircle } from "react-icons/fa";
import Link from "next/link";

export function CTASection() {
  const bgVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        duration: 3,
        repeat: Infinity,
        repeatType: "reverse"
      }
    }
  };

  return (
    <section id="cta" className="py-24 px-4 md:px-8 lg:px-16 bg-slate-950 relative overflow-hidden">
      {/* Animated Background Effects */}
      <motion.div
        variants={bgVariants}
        initial="initial"
        animate="animate"
        className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-5 -z-10"
      ></motion.div>
      <motion.div
        variants={bgVariants}
        initial="initial"
        animate="animate"
        transition={{ delay: 1.5 }}
        className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl opacity-5 -z-10"
      ></motion.div>

      {/* Radial gradient background */}
      <div className="absolute inset-0 bg-radial-gradient from-gray-900/0 to-gray-900/80 -z-10"></div>

      {/* Content Container */}
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="bg-gray-900 bg-opacity-20 backdrop-blur-md p-8 md:p-12 lg:p-16 rounded-2xl border border-gray-800 shadow-2xl">
          <div className="text-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="w-16 h-16 mx-auto mb-6 relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20 animate-ping" style={{ animationDuration: '3s' }}></div>
              <div className="relative flex items-center justify-center h-full">
                <FaPlayCircle className="w-16 h-16 text-white opacity-80" />
              </div>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-3xl md:text-5xl font-bold mb-6 text-white"
            >
              Ready to Transform Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                Educational Journey
              </span>
              ?
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-gray-200 mb-8 max-w-2xl mx-auto"
            >
              Join thousands of learners who have already discovered the power of
              AI-driven personalized education. Start your Kyorime (きょりめ) experience today.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/dashboard">
                <button className="group relative inline-flex h-12 overflow-hidden rounded-full p-[1px] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-slate-950 cursor-pointer">
                  <span className="absolute inset-[-1000%] animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#3b82f6_0%,#8b5cf6_50%,#3b82f6_100%)]" />
                  <span className="inline-flex h-full w-full cursor-pointer items-center justify-center rounded-full bg-slate-950 px-6 py-1.5 text-sm font-semibold text-white backdrop-blur-2xl gap-2 transition-all duration-300 group-hover:bg-slate-900">
                    <FaLocationArrow className="text-blue-400 group-hover:scale-110 transition-transform duration-300" />
                    Start Your Free Trial
                  </span>
                </button>
              </Link>

              <Link href="/sign-in">
                <button className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 bg-white/10 px-6 py-1.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/20 hover:scale-105 cursor-pointer">
                  Schedule Demo
                </button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <p className="text-gray-400 mt-6 text-sm">
                No credit card required. 14-day free trial.
              </p>

              {/* Trust badges */}
              <div className="flex justify-center mt-8 space-x-6 opacity-70">
                <div className="flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-xs">128-bit SSL Encryption</span>
                </div>
                <div className="flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-xs">100% Satisfaction Guarantee</span>
                </div>
                <div className="flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-xs">24/7 Support</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
