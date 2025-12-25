"use client";

import { cn } from "@/lib/utils";
import {
  IconAdjustmentsBolt,
  IconCloud,
  IconCurrencyDollar,
  IconEaseInOut,
  IconHeart,
  IconHelp,
  IconRouteAltLeft,
  IconTerminal2,
} from "@tabler/icons-react";
import { motion } from "framer-motion";

export function FeaturesSection() {
  const features = [
    {
      title: "AI Tools for Career Growth",
      description:
        "Build resumes, cover letters, presentations, and more with smart AI utilities tailored for job seekers and professionals.",
      icon: <IconAdjustmentsBolt className="w-6 h-6" />,
    },
    {
      title: "Interactive Learning Experience",
      description:
        "Engage with project-based and topic-based learning paths, designed to help you grow through real-world practice.",
      icon: <IconRouteAltLeft className="w-6 h-6" />,
    },
    {
      title: "Sharpen Your Skills",
      description:
        "Solve coding challenges, take quizzes, and participate in competitions to test and showcase your skills.",
      icon: <IconTerminal2 className="w-6 h-6" />,
    },
    {
      title: "Seamless User Experience",
      description:
        "Simple, intuitive interface that works flawlessly across all devices—no steep learning curve, just results.",
      icon: <IconEaseInOut className="w-6 h-6" />,
    },
    {
      title: "Always Available",
      description:
        "Access your tools, content, and resources anytime. Our infrastructure is built to ensure 100% uptime.",
      icon: <IconCloud className="w-6 h-6" />,
    },
    {
      title: "Support When You Need It",
      description:
        "Get help from AI agents 24/7, or reach out to our team—we're here to back you every step of the way.",
      icon: <IconHelp className="w-6 h-6" />,
    },
    {
      title: "Transparent Pricing",
      description:
        "No hidden fees, no surprises. Try features for free—upgrade only when you're ready.",
      icon: <IconCurrencyDollar className="w-6 h-6" />,
    },
    {
      title: "Student-Centered Design",
      description:
        "Built for students, educators, and institutions—our platform grows with you from classroom to career.",
      icon: <IconHeart className="w-6 h-6" />,
    },
  ];

  return (
    <div id="features" className="bg-transparent py-24 px-6 md:px-12 text-white relative overflow-hidden">
      {/* Spotlight effects */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-5"></div>
      <div className="absolute bottom-1/4 left-1/4 w-72 h-72 bg-purple-500 rounded-full filter blur-3xl opacity-5"></div>
      <div className="absolute top-1/2 left-0 w-64 h-64 bg-green-500 rounded-full filter blur-3xl opacity-5"></div>
      
      {/* Title with enhanced styling */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        viewport={{ once: true }}
        className="text-center mb-10"
      >
        <h2 className="font-semibold text-5xl bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          <span className="block text-lg font-normal text-blue-400 mb-2">Explore Our</span>
          Revolutionized Features
        </h2>
        <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto my-6"></div>
        <p className="text-gray-300 max-w-2xl mx-auto text-lg">
          Cutting-edge tools and capabilities designed to accelerate your career journey and transform your learning experience
        </p>
      </motion.div>
      
      {/* Features Grid - UNCHANGED LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 relative z-10 py-10 max-w-7xl mx-auto">
        {features.map((feature, index) => (
          <Feature key={feature.title} {...feature} index={index} />
        ))}
      </div>
      
      {/* Subtle animated background */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(20,20,20,0.2)_0%,rgba(20,20,20,0)_70%)] pointer-events-none"></div>
    </div>
  );
}

const Feature = ({ title, description, icon, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      viewport={{ once: true }}
      className={cn(
        "flex flex-col lg:border-r py-10 relative group/feature border-neutral-800",
        (index === 0 || index === 4) && "lg:border-l border-neutral-800",
        index < 4 && "lg:border-b border-neutral-800"
      )}
    >
      {/* Original hover effects - UNCHANGED */}
      {index < 4 && (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-gradient-to-t from-neutral-800 to-transparent pointer-events-none" />
      )}
      {index >= 4 && (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-gradient-to-b from-neutral-800 to-transparent pointer-events-none" />
      )}
      
      {/* Enhanced icon area with spotlight effect */}
      <div className="mb-4 relative z-10 px-10 text-neutral-400">
        <div className="relative">
          {icon}
          <div className="absolute -inset-1  opacity-0 group-hover/feature:opacity-20 rounded-full blur-md transition-opacity duration-300"></div>
        </div>
      </div>
      
      {/* Original title styling - UNCHANGED */}
      <div className="text-lg font-bold mb-2 relative z-10 px-10">
        <div className="absolute left-0 inset-y-0 h-6 group-hover/feature:h-8 w-1 rounded-tr-full rounded-br-full bg-neutral-700  transition-all duration-200 origin-center" />
        <span className="group-hover/feature:translate-x-2 transition duration-200 inline-block text-neutral-100">
          {title}
        </span>
      </div>
      
      {/* Original description styling - UNCHANGED */}
      <p className="text-sm text-neutral-300 max-w-xs relative z-10 px-10">
        {description}
      </p>
    </motion.div>
  );
};

export default FeaturesSection;
