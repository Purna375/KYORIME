"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { FaChevronDown } from "react-icons/fa";

export default function FAQSection() {
  const faqs = [
    {
      question: "Is Kyorime (きょりめ) suitable for absolute beginners?",
      answer: "Yes! Our AI adapts to all levels, from beginner to advanced learners. We provide personalized learning paths that grow with you as you develop your skills.",
    },
    {
      question: "Can I cancel my subscription anytime?",
      answer: "Absolutely. You can cancel or switch plans anytime from your dashboard with no hidden fees or complications. We believe in flexibility and providing value, not locking you in.",
    },
    {
      question: "Do I need to install any software?",
      answer: "No. Kyorime (きょりめ) is fully web-based and accessible on any modern browser. This means you can access your learning materials, projects, and tools from anywhere, on any device with internet access.",
    },
    {
      question: "What makes Kyorime (きょりめ) different from other platforms?",
      answer: "We combine AI-driven personalization with hands-on tools like resume and cover letter builders tailored to your career goals. Our unique approach integrates learning with practical career development to give you a complete ecosystem for professional growth.",
    },
  ];

  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  return (
    <section id="faq" className="py-24 bg-transparent text-white relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-1/3 left-0 w-72 h-72 bg-blue-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>
      <div className="absolute bottom-1/3 right-0 w-80 h-80 bg-purple-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>

      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            Frequently Asked Questions
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto mb-8"></div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Got questions? We've got answers to help you get started with Kyorime (きょりめ).
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-4xl mx-auto space-y-6"
        >
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="bg-gray-900 bg-opacity-30 backdrop-blur-sm rounded-lg border border-gray-800 hover:border-gray-700 transition-all duration-300 overflow-hidden"
            >
              <div
                onClick={() => toggleFAQ(index)}
                className="p-5 cursor-pointer flex justify-between items-center"
              >
                <h3 className="font-semibold text-lg text-white">{faq.question}</h3>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="text-blue-400"
                >
                  <FaChevronDown />
                </motion.div>
              </div>

              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{
                  height: openIndex === index ? "auto" : 0,
                  opacity: openIndex === index ? 1 : 0
                }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="p-5 pt-0 border-t border-gray-800">
                  <p className="text-gray-300">{faq.answer}</p>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </motion.div>

        {/* Additional question prompt */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: true }}
          className="text-center mt-12 max-w-2xl mx-auto"
        >
          <div className="bg-gray-900 bg-opacity-30 backdrop-blur-sm p-6 rounded-lg border border-gray-800">
            <h4 className="text-xl font-semibold mb-3 text-white">Still have questions?</h4>
            <p className="text-gray-400 mb-5">Our team is here to help you with any other questions you might have.</p>
            <button className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white font-medium rounded-lg transition-all duration-300">
              Contact Support
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
