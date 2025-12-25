"use client";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { FaRobot, FaUserGraduate, FaRocket } from "react-icons/fa";
import { MdOutlineDesignServices } from "react-icons/md";
import { SiRoboflow } from "react-icons/si";

export default function AboutSection() {
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const featureItems = [
    {
      icon: <FaRobot className="text-blue-400 w-6 h-6" />,
      title: "AI-powered Personalization",
      description:
        "Tailored learning experiences that adapt to your unique career goals and skill level.",
    },
    {
      icon: <FaUserGraduate className="text-purple-400 w-6 h-6" />,
      title: "Student-Centric Learning Paths",
      description:
        "Custom curricula designed specifically for students at every stage of their career journey.",
    },
    {
      icon: <MdOutlineDesignServices className="text-green-400 w-6 h-6" />,
      title: "Portfolio & Resume Builders",
      description:
        "Professional tools to showcase your skills and create impressive portfolios that stand out.",
    },
    {
      icon: <FaRocket className="text-yellow-400 w-6 h-6" />,
      title: "Quizzes, Competitions & Career Tools",
      description:
        "Interactive challenges to test your knowledge and advance your professional development.",
    },
  ];

  return (
    <section id="about" className="bg-transparent py-24 px-6 md:px-12 text-white relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Welcome to KALKI
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto mb-8"></div>
          <p className="text-gray-300 text-lg max-w-3xl mx-auto">
            KALKI is your intelligent career companion. Whether you're just
            starting out or preparing for competitive placements, our platform
            combines AI precision with interactive tools to help you master
            coding, ace interviews, and build professional portfolios.
          </p>
        </motion.div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* Feature List */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="space-y-8"
          >
            {featureItems.map((item, index) => (
              <motion.div
                key={index}
                variants={fadeIn}
                className="bg-gray-900 bg-opacity-30 backdrop-blur-sm p-6 rounded-lg border border-gray-800 hover:border-gray-700 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gray-800 bg-opacity-50 rounded-lg">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-gray-400">{item.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Graphic Element */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="relative hidden md:block"
          >
            <div className="relative w-full aspect-square">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full animate-pulse"></div>
              <div className="absolute inset-4 border-2 border-dashed border-gray-700 rounded-full flex items-center justify-center">
                <div className="w-3/4 h-3/4 bg-gray-900 bg-opacity-60 backdrop-blur-md rounded-full flex items-center justify-center">
                  <div className="text-center items-center justify-center">
                    <div className="w-24 h-24 mx-auto mb-4 relative">
                      <div
                        className="absolute inset-0 bg-blue-500 rounded-full opacity-20 animate-ping"
                        style={{ animationDuration: "3s" }}
                      ></div>
                      <div className="relative flex items-center justify-center h-full">
                        <Logo />
                      </div>
                    </div>
                    <p className="text-gray-400 -mt-10">
                      Your career acceleration platform
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <div className="inline-block bg-gradient-to-r from-blue-500 to-purple-500 p-px rounded-lg">
            <button className="bg-gray-900 hover:bg-gray-800 transition-colors duration-300 text-white font-medium py-3 px-8 rounded-lg">
              Start Your Journey
            </button>
          </div>
          <p className="text-gray-400 mt-6">
            Join thousands of students accelerating their careers with KALKI
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export const Logo = () => {
  const [shimmerPosition, setShimmerPosition] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Only set up the interval if it doesn't exist yet
    if (intervalRef.current === null) {
      intervalRef.current = setInterval(() => {
        setShimmerPosition((prev) => (prev >= 100 ? 0 : prev + 2));
      }, 50);
    }
    
    // Clean up function to clear the interval when component unmounts
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []); // Empty dependency array means this only runs once on mount

  return (
    <div className="py-4 px-2">
      <a href="/dashboard" className="flex items-center justify-center gap-3">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <SiRoboflow className="w-10 h-10 text-gray-200 dark:text-gray-300" />
        </motion.div>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-3xl font-extrabold tracking-wide"
          style={{
            backgroundImage: "linear-gradient(120deg, #aaa, #fff, #aaa)",
            backgroundSize: "200% 100%",
            backgroundPosition: `${shimmerPosition}% 0%`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
            textShadow: "0 1px 1px rgba(0,0,0,0.15)",
            transition: "background-position 0.3s ease-out",
          }}
        >
          KALKI
        </motion.span>
      </a>
    </div>
  );
};
