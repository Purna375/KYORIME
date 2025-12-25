"use client";
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function TestimonialsSection() {
  const testimonials = [
    {
      name: "Aarav Gupta",
      role: "Student, IIT Delhi",
      quote: "KALKI's personalized AI curriculum helped me land an internship at my dream company."
    },
    {
      name: "Sneha Reddy",
      role: "Placement Officer",
      quote: "It's a game-changer for college training programs. Easy to manage, and the AI tools are top-notch."
    },
    {
      name: "Raj Malhotra",
      role: "Frontend Developer",
      quote: "The Resume Builder and quizzes made my job prep much easier. Super helpful!"
    },
    {
      name: "Priya Sharma",
      role: "Data Science Student",
      quote: "The interactive coding challenges pushed my skills to the next level. Highly recommended!"
    },
    {
      name: "Vikram Patel",
      role: "HR Manager",
      quote: "We've hired three graduates from KALKI's program. Their practical skills are exactly what we need."
    }
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef(null);

  const fadeVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0 }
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

  useEffect(() => {
    startInterval();
    return () => clearInterval(intervalRef.current);
  }, [testimonials.length]);

  const startInterval = () => {
    intervalRef.current = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setActiveIndex((current) => (current + 1) % testimonials.length);
        setIsAnimating(false);
      }, 500);
    }, 5000);
  };

  const goToSlide = (index) => {
    clearInterval(intervalRef.current);
    setIsAnimating(true);
    setTimeout(() => {
      setActiveIndex(index);
      setIsAnimating(false);
      startInterval();
    }, 300);
  };

  return (
    <motion.section 
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={staggerContainer}
      className="w-full py-20 lg:py-32 bg-transparent relative overflow-hidden"
      id='testimonials'
    >
      {/* Decorative Elements */}
      <div className="absolute top-1/4 right-0 w-80 h-80 bg-purple-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>
      <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-blue-500 rounded-full filter blur-3xl opacity-5 -z-10"></div>

      <div className="max-w-6xl mx-auto px-4">
        <motion.div 
          variants={fadeVariants}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-3 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            What People Are Saying
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto mb-8"></div>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Real feedback from learners and educators who transformed their journey with KALKI.
          </p>
        </motion.div>

        <motion.div 
          variants={fadeVariants}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative h-72 md:h-64 overflow-hidden rounded-xl shadow-xl bg-gray-900 bg-opacity-30 backdrop-blur-sm border border-gray-800 max-w-4xl mx-auto"
        >
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className={`absolute top-0 left-0 w-full h-full p-8 flex flex-col justify-center transition-all duration-500 ease-in-out 
                ${index === activeIndex ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full"}
                ${isAnimating ? "scale-95" : "scale-100"}`}
              style={{ zIndex: index === activeIndex ? 10 : 0 }}
            >
              <div className="relative mb-6">
                <span className="text-6xl absolute -top-8 -left-2 text-blue-400 opacity-40">"</span>
                <p className="text-lg md:text-xl italic text-gray-300 relative z-10">
                  {testimonial.quote}
                </p>
                <span className="text-6xl absolute -bottom-16 right-0 text-purple-500 opacity-40">"</span>
              </div>
              
              <div className="mt-4 flex items-center">
                <div className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500/30 to-purple-500/30 backdrop-blur-sm text-white font-bold mr-4">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-white">{testimonial.name}</h4>
                  <p className="text-sm text-purple-400">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
          
          {/* Animated side indicators */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-16 bg-gradient-to-b from-blue-400 to-purple-400 rounded-r opacity-70"></div>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-16 bg-gradient-to-b from-purple-400 to-blue-400 rounded-l opacity-70"></div>
        </motion.div>

        <motion.div 
          variants={fadeVariants}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="flex justify-center mt-8 space-x-2"
        >
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 
                ${index === activeIndex 
                  ? "bg-gradient-to-r from-blue-500 to-purple-500 w-8" 
                  : "bg-gray-700 hover:bg-gray-600"}`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}
