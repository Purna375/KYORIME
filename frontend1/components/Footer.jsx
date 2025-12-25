"use client";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { FaFacebookF, FaLinkedinIn, FaTwitter, FaInstagram } from "react-icons/fa";
import { SiRoboflow } from "react-icons/si";

export default function Footer() {
  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const pulse = {
    initial: { scale: 1 },
    animate: {
      scale: [1, 1.05, 1],
      transition: { duration: 2, repeat: Infinity }
    }
  };

  // Current year for copyright
  const currentYear = new Date().getFullYear();

  // Social media links with hover effects
  const socialLinks = [
    { icon: <FaFacebookF />, color: "from-blue-400 to-blue-600", href: "#" },
    { icon: <FaTwitter />, color: "from-blue-300 to-blue-500", href: "#" },
    { icon: <FaLinkedinIn />, color: "from-blue-500 to-purple-500", href: "#" },
    { icon: <FaInstagram />, color: "from-purple-400 to-pink-500", href: "#" }
  ];

  return (
    <footer id="footer" className="relative bg-transparent text-gray-300 px-4 py-16 md:px-12 lg:px-24 overflow-hidden">
      {/* Decorative Elements - similar to About section */}
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>
      <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>
      
      {/* Animated border top */}
      <div className="max-w-screen mx-auto relative">
        <motion.div 
          initial={{ width: "0%" }}
          whileInView={{ width: "100%" }}
          transition={{ duration: 1.5 }}
          viewport={{ once: true }}
          className="h-px bg-gradient-to-r from-blue-400 to-purple-400 mb-12"
        ></motion.div>

        {/* Main Footer Content */}
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 md:gap-6 lg:gap-10"
        >
          {/* Brand Column */}
          <motion.div variants={fadeInUp} className="space-y-4">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <Logo className="mb-3" />
            </motion.div>
            <p className="text-gray-400 text-sm">
              Empowering students with AI-driven tools and personalized learning paths to transform education and career growth.
            </p>
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              viewport={{ once: true }}
              className="w-16 h-1 bg-gradient-to-r from-blue-400 to-purple-400"
            ></motion.div>
          </motion.div>

          {/* Navigation Column */}
          <motion.div variants={fadeInUp} className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Explore</h3>
            <ul className="space-y-3">
              {["Learning", "Coding Practice", "Quizzes & Competitions", "AI Tools"].map((item, index) => (
                <motion.li 
                  key={index}
                  variants={fadeInUp}
                  whileHover={{ x: 5 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  <a href="#" className="text-gray-400 hover:text-white flex items-center group">
                    <span className="w-0 group-hover:w-2 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 mr-0 group-hover:mr-2 transition-all duration-300"></span>
                    {item}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Resources Column */}
          <motion.div variants={fadeInUp} className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Resources</h3>
            <ul className="space-y-3">
              {["Pricing", "FAQs", "Testimonials", "About Us"].map((item, index) => (
                <motion.li 
                  key={index}
                  variants={fadeInUp}
                  whileHover={{ x: 5 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  <a href="#" className="text-gray-400 hover:text-white flex items-center group">
                    <span className="w-0 group-hover:w-2 h-0.5 bg-gradient-to-r from-blue-400 to-purple-400 mr-0 group-hover:mr-2 transition-all duration-300"></span>
                    {item}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Connect/Social Column */}
          <motion.div variants={fadeInUp} className="space-y-4">
            <h3 className="text-white font-semibold text-lg">Connect</h3>
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="flex flex-wrap gap-3"
            >
              {socialLinks.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  variants={fadeInUp}
                  whileHover={{ y: -5 }}
                  className={`relative p-3 bg-gray-800 bg-opacity-50 rounded-lg text-white overflow-hidden group`}
                >
                  {social.icon}
                  <motion.div 
                    className={`absolute inset-0 bg-gradient-to-r ${social.color} opacity-0 group-hover:opacity-20 transition-opacity duration-300`}
                    whileHover={{ scale: 1.2 }}
                  ></motion.div>
                </motion.a>
              ))}
            </motion.div>
            
            {/* Newsletter Subscribe */}
            <motion.div 
              variants={fadeInUp}
              className="mt-6 pt-4"
            >
              <h4 className="text-sm font-medium text-white mb-2">Stay Updated</h4>
              <div className="flex">
                <input 
                  type="email" 
                  placeholder="Your email" 
                  className="bg-gray-900 bg-opacity-50 border border-gray-700 rounded-l-md py-2 px-3 text-sm w-full focus:outline-none focus:border-blue-400"
                />
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-blue-500 to-purple-500 text-white py-2 px-4 rounded-r-md text-sm font-medium"
                >
                  Submit
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Animated separator */}
        <motion.div 
          initial={{ width: "0%" }}
          whileInView={{ width: "100%" }}
          transition={{ duration: 1.5, delay: 0.5 }}
          viewport={{ once: true }}
          className="h-px bg-gradient-to-r from-purple-400 to-blue-400 my-8"
        ></motion.div>

        {/* Bottom footer */}
        <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500 pt-4">
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            viewport={{ once: true }}
          >
            © {currentYear} KALKI. All rights reserved.
          </motion.p>
          
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex space-x-6 mt-4 md:mt-0"
          >
            {["Privacy Policy", "Terms of Service", "Contact Us"].map((item, index) => (
              <motion.a 
                key={index} 
                href="#" 
                variants={fadeInUp}
                className="hover:text-white transition-colors duration-300"
              >
                {item}
              </motion.a>
            ))}
          </motion.div>
        </div>
        
        {/* Pulse animation around logo */}
        <motion.div
          className="absolute left-1/2 bottom-4 transform -translate-x-1/2"
          {...pulse}
        >
          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-400 to-purple-400"></div>
        </motion.div>
      </div>
    </footer>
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
      <a href="/" className="flex items-center justify-center gap-3">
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
