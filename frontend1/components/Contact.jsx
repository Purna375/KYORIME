"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  FaMapMarkerAlt, 
  FaPhoneAlt, 
  FaEnvelope,
  FaFacebookF, 
  FaInstagram, 
  FaLinkedinIn, 
  FaTwitter 
} from "react-icons/fa";

const fadeIn = {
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
      staggerChildren: 0.2
    }
  }
};

const slideIn = {
  hidden: { opacity: 0, x: -20 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.5 }
  }
};

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      // Reset form after showing success message
      setTimeout(() => {
        setSubmitted(false);
        setFormData({ name: "", email: "", subject: "", message: "" });
      }, 3000);
    }, 1500);
  };

  return (
    <section id="contact" className="py-24 px-4 md:px-12 bg-transparent relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>
      <div className="absolute bottom-20 left-10 w-64 h-64 bg-purple-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>
      
      <div className="max-w-6xl mx-auto">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeIn}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Get in{" "}
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Touch
            </span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto mb-6"></div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Have questions or ready to get started? Reach out to our team for
            personalized assistance with your career journey.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Contact Information */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.h3 
              variants={fadeIn}
              className="text-2xl font-semibold mb-8 text-white"
            >
              Contact Information
            </motion.h3>
            
            <div className="space-y-8">
              <motion.div 
                variants={slideIn}
                className="flex items-start group"
              >
                <div className="mr-4 mt-1 w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 bg-opacity-50 text-blue-400 group-hover:bg-blue-500/20 transition-all duration-300">
                  <FaMapMarkerAlt className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Address</h4>
                  <p className="text-gray-400">
                    123 Innovation Drive, Suite 400<br />
                    San Francisco, CA 94107
                  </p>
                </div>
              </motion.div>

              <motion.div 
                variants={slideIn}
                className="flex items-start group"
              >
                <div className="mr-4 mt-1 w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 bg-opacity-50 text-purple-400 group-hover:bg-purple-500/20 transition-all duration-300">
                  <FaPhoneAlt className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Phone</h4>
                  <p className="text-gray-400">+1 (555) 123-4567</p>
                </div>
              </motion.div>

              <motion.div 
                variants={slideIn}
                className="flex items-start group"
              >
                <div className="mr-4 mt-1 w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 bg-opacity-50 text-green-400 group-hover:bg-green-500/20 transition-all duration-300">
                  <FaEnvelope className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Email</h4>
                  <p className="text-gray-400">info@kalki.ai</p>
                </div>
              </motion.div>
            </div>

            <motion.div 
              variants={fadeIn}
              className="mt-12"
            >
              <h3 className="text-2xl font-semibold mb-6 text-white">
                Follow Us
              </h3>
              <div className="flex space-x-4">
                <a
                  href="#"
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 bg-opacity-50 text-blue-400 hover:bg-blue-500/20 transform hover:-translate-y-1 transition-all duration-300"
                  aria-label="Facebook"
                >
                  <FaFacebookF className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 bg-opacity-50 text-purple-400 hover:bg-purple-500/20 transform hover:-translate-y-1 transition-all duration-300"
                  aria-label="Instagram"
                >
                  <FaInstagram className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 bg-opacity-50 text-green-400 hover:bg-green-500/20 transform hover:-translate-y-1 transition-all duration-300"
                  aria-label="LinkedIn"
                >
                  <FaLinkedinIn className="h-5 w-5" />
                </a>
                <a
                  href="#"
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-800 bg-opacity-50 text-yellow-400 hover:bg-yellow-500/20 transform hover:-translate-y-1 transition-all duration-300"
                  aria-label="Twitter"
                >
                  <FaTwitter className="h-5 w-5" />
                </a>
              </div>
            </motion.div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="relative"
          >
            <h3 className="text-2xl font-semibold mb-8 text-white">
              Send Us a Message
            </h3>
            
            {submitted ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gray-800/30 backdrop-blur-sm border border-green-500/30 rounded-lg p-8 text-center"
              >
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="text-xl font-semibold text-white mb-2">Message Sent!</h4>
                <p className="text-gray-400">We'll get back to you as soon as possible.</p>
              </motion.div>
            ) : (
              <div className="space-y-6 bg-gray-900/30 backdrop-blur-sm p-6 md:p-8 rounded-lg border border-gray-800">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="name"
                      className="block mb-2 text-sm font-medium text-gray-300"
                    >
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="bg-gray-800/50 border border-gray-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="block mb-2 text-sm font-medium text-gray-300"
                    >
                      Your Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="bg-gray-800/50 border border-gray-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="subject"
                    className="block mb-2 text-sm font-medium text-gray-300"
                  >
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="bg-gray-800/50 border border-gray-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3"
                    placeholder="How can we help you?"
                  />
                </div>
                <div>
                  <label
                    htmlFor="message"
                    className="block mb-2 text-sm font-medium text-gray-300"
                  >
                    Your Message
                  </label>
                  <textarea
                    id="message"
                    rows={6}
                    value={formData.message}
                    onChange={handleChange}
                    className="bg-gray-800/50 border border-gray-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3"
                    placeholder="Leave a comment..."
                  ></textarea>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="relative overflow-hidden group bg-gradient-to-r from-blue-500 to-purple-500 p-px rounded-lg"
                >
                  <div className="bg-gray-900 group-hover:bg-gray-800 h-full w-full rounded-lg px-6 py-3 transition-all duration-300">
                    <span className="flex items-center justify-center text-white font-medium">
                      {isSubmitting ? (
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      ) : null}
                      {isSubmitting ? "Sending..." : "Send Message"}
                    </span>
                  </div>
                </button>
              </div>
            )}
            
            {/* Animated background elements */}
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-blue-500 rounded-full filter blur-3xl opacity-5 animate-pulse"></div>
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-purple-500 rounded-full filter blur-3xl opacity-5 animate-pulse" style={{ animationDelay: "1s" }}></div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
