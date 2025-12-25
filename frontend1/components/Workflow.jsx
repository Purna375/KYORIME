"use client";

import { BsStars, BsGear } from "react-icons/bs";
import { HiOutlineAcademicCap } from "react-icons/hi";
import { FaChartLine } from "react-icons/fa";
import { Spotlight } from "./ui/Spotlight";
import { motion } from "framer-motion";

function Workflow() {
  const steps = [
    {
      number: "01",
      title: "Sign Up / Sign In",
      description:
        "Create your account or log in to access personalized learning tools and features.",
      icon: <BsStars className="h-6 w-6" />,
    },
    {
      number: "02",
      title: "Explore Learning Paths",
      description:
        "Access structured programs tailored to your goals—technical skills, career prep, and more.",
      icon: <HiOutlineAcademicCap className="h-6 w-6" />,
    },
    {
      number: "03",
      title: "Practice & Compete",
      description:
        "Improve through hands-on coding practice, quizzes, and live competitions.",
      icon: <FaChartLine className="h-6 w-6" />,
    },
    {
      number: "04",
      title: "Leverage AI Tools",
      description:
        "Boost your career with AI-powered tools like Resume Builder, Screening, Cover Letter Generator, and Presentation Builder.",
      icon: <BsGear className="h-6 w-6" />,
    },
  ];

  return (
    <section id="workflow" className="py-24 px-4 md:px-8 bg-transparent relative overflow-hidden">
      {/* Multiple Spotlight Effects */}
      <Spotlight
        className="-top-40 right-0 md:-top-20 md:right-60"
        fill="white"
      />
      <Spotlight
        className="hidden md:block bottom-40 left-10"
        fill="blue"
        size={300}
      />
      
      {/* Background Decorative Elements */}
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-5"></div>
      <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-purple-500 rounded-full filter blur-3xl opacity-5"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Enhanced Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-blue-400 text-lg block mb-2">Simple Process</span>
          <h2 className="text-3xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            How KALKI Works
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto my-6"></div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Our simple yet powerful process is designed to revolutionize your
            learning experience from day one.
          </p>
        </motion.div>
        
        {/* Steps Grid - UNCHANGED CORE DESIGN */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="relative p-6 rounded-2xl bg-gray-900/30 backdrop-blur-sm border border-gray-800/50 group hover:border-gray-500/30 transition-all"
            >
              {/* Enhanced Icon Circle with Glow Effect */}
              <div className="absolute -top-4 -left-4 w-12 h-12 flex items-center justify-center rounded-full bg-gray-500/20 text-gray-400 backdrop-blur-md border border-gray-500/30 group-hover:bg-gray-300/30 group-hover:text-white transition-all overflow-hidden">
                <div className="relative z-10">
                  {step.icon}
                </div>
                <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              </div>
              
              {/* Background Number - UNCHANGED */}
              <span className="text-5xl font-bold text-gray-600/30 absolute bottom-3 right-3">
                {step.number}
              </span>
              
              {/* Card Content - UNCHANGED */}
              <h3 className="text-xl font-semibold mb-2 text-white mt-6">
                {step.title}
              </h3>
              <p className="text-gray-400">{step.description}</p>
              
              {/* Subtle Hover Effect */}
              <div className="absolute inset-0 bg-gradient-to-b from-blue-500/0 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl pointer-events-none"></div>
            </motion.div>
          ))}
        </div>
        
        {/* Additional Path Visual Element */}
        <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-gray-800 to-transparent -translate-y-12 z-0"></div>
      </div>
      
      {/* Subtle animated background */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(20,20,20,0.2)_0%,rgba(20,20,20,0)_70%)] pointer-events-none"></div>
    </section>
  );
}

export default Workflow;
