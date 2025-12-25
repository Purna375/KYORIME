"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FaCheck, FaStar } from "react-icons/fa";
import { RiFlashlightFill } from "react-icons/ri";

export default function PricingSection() {
  const [isYearly, setIsYearly] = useState(false);
  
  const plans = [
    {
      title: "Starter",
      price: "Free",
      yearlyPrice: "Free",
      description: "Perfect for beginners exploring our platform",
      features: [
        "Access to basic learning paths",
        "AI Resume Builder",
        "Limited coding practice",
        "Community support",
      ],
      color: "blue",
      icon: <motion.div 
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -z-10 w-full h-full opacity-5"
      >
        <div className="w-72 h-72 rounded-full bg-blue-500 blur-3xl" />
      </motion.div>,
    },
    {
      title: "Pro",
      price: "$9.99/mo",
      yearlyPrice: "$99/yr",
      description: "Ideal for students serious about their career",
      features: [
        "All Starter features",
        "Unlimited coding practice",
        "AI Cover Letter & Presentation Tools",
        "Advanced learning analytics",
        "Priority support",
      ],
      highlighted: true,
      color: "purple",
      badge: "Most Popular",
      icon: <motion.div 
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -z-10 w-full h-full opacity-10"
      >
        <div className="w-80 h-80 rounded-full bg-purple-500 blur-3xl" />
      </motion.div>,
    },
    {
      title: "Enterprise",
      price: "Custom",
      yearlyPrice: "Custom",
      description: "For organizations and educational institutions",
      features: [
        "All Pro features",
        "Team management & reports",
        "Integration with LMS",
        "Dedicated support & training",
      ],
      color: "green",
      icon: <motion.div 
        initial={{ rotate: 0 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -z-10 w-full h-full opacity-5"
      >
        <div className="w-72 h-72 rounded-full bg-green-500 blur-3xl" />
      </motion.div>,
    },
  ];

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section id="pricing" className="py-24 text-white relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-20 left-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-5"></div>
      <div className="absolute bottom-20 right-0 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl opacity-5"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(20,20,20,0.2)_0%,rgba(20,20,20,0)_70%)]"></div>
      
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header Section */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="inline-block mb-4"
          >
            <div className="bg-gradient-to-r from-blue-400 to-purple-400 p-px rounded-full">
              <div className="bg-gray-900 rounded-full px-6 py-2 text-white">
                <RiFlashlightFill className="inline-block mr-2 text-yellow-400" />
                Unlock your full potential today
              </div>
            </div>
          </motion.div>
          
          <h2 className="text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Simple, Transparent Pricing
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto my-6"></div>
          <p className="text-gray-400 text-xl max-w-2xl mx-auto">
            Choose the plan that suits your growth journey
          </p>
          
          {/* Billing Toggle */}
          <div className="mt-8 flex items-center justify-center">
            <span className={`mr-3 ${!isYearly ? 'text-white font-medium' : 'text-gray-400'}`}>Monthly</span>
            <div 
              onClick={() => setIsYearly(!isYearly)}
              className="relative cursor-pointer w-16 h-8 bg-gray-800 rounded-full p-1 transition-colors duration-300 ease-in-out"
            >
              <motion.div 
                animate={{ x: isYearly ? 32 : 0 }}
                transition={{ type: "spring", stiffness: 700, damping: 30 }}
                className="w-6 h-6 bg-white rounded-full shadow-md"
              />
            </div>
            <span className={`ml-3 flex items-center ${isYearly ? 'text-white font-medium' : 'text-gray-400'}`}>
              Yearly <span className="ml-2 bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded-full">Save 20%</span>
            </span>
          </div>
        </motion.div>
        
        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeInUp}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative"
            >
              {/* Background Animation */}
              {plan.icon}
              
              {/* Card */}
              <motion.div
                whileHover={{ y: -5, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className={`relative group p-8 rounded-2xl border overflow-hidden ${
                  plan.highlighted 
                    ? "border-purple-400/50 bg-gradient-to-b from-gray-900 to-gray-800" 
                    : "border-gray-800 bg-gray-900/50 backdrop-blur-sm"
                }`}
              >
                {/* Popular Badge */}
                {plan.badge && (
                  <div className="absolute -right-12 top-6 rotate-45 bg-purple-500 text-white px-12 py-1 text-sm font-medium">
                    {plan.badge}
                  </div>
                )}
                
                {/* Glass highlight effect */}
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/5 to-transparent"></div>
                
                {/* Plan Header */}
                <h3 className={`text-2xl font-semibold mb-2 ${plan.highlighted ? "text-white" : ""}`}>
                  {plan.title}
                </h3>
                <p className="text-gray-400 text-sm mb-6">{plan.description}</p>
                
                {/* Plan Price */}
                <div className="flex items-end mb-6">
                  <div className="text-4xl font-bold">
                    {isYearly ? plan.yearlyPrice : plan.price}
                  </div>
                  {plan.price !== "Free" && plan.price !== "Custom" && (
                    <div className="text-gray-400 ml-2 pb-1">
                      {isYearly ? "/year" : "/month"}
                    </div>
                  )}
                </div>
                
                {/* Features List */}
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <motion.li 
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + (i * 0.1) }}
                      viewport={{ once: true }}
                      className="flex items-start"
                    >
                      <div className={`p-1 rounded-full mr-3 mt-0.5 bg-${plan.color}-500/20`}>
                        <FaCheck className={`text-${plan.color}-400 text-xs`} />
                      </div>
                      <span className={`${plan.highlighted ? "text-gray-200" : "text-gray-300"}`}>
                        {feature}
                      </span>
                    </motion.li>
                  ))}
                </ul>
                
                {/* CTA Button */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full py-3 px-4 rounded-lg text-white font-semibold transition-all duration-300 ${
                    plan.highlighted
                      ? "bg-gradient-to-r from-purple-500 to-blue-500 hover:shadow-lg hover:shadow-purple-500/20"
                      : "bg-gray-700 hover:bg-gray-600"
                  }`}
                >
                  {plan.price === "Free" ? "Get Started" : plan.price === "Custom" ? "Contact Sales" : "Subscribe Now"}
                </motion.button>
              </motion.div>
            </motion.div>
          ))}
        </div>
        
        {/* Trust Badges */}
        {/* <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <p className="text-gray-500 mb-4">Trusted by students from top universities worldwide</p>
          <div className="flex flex-wrap justify-center gap-8 opacity-50">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-8 w-24 bg-gray-700 rounded-md"></div>
            ))}
          </div>
        </motion.div> */}
      </div>
    </section>
  );
}
