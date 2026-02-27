"use client";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { FaRobot, FaUserGraduate, FaRocket } from "react-icons/fa";
import { MdOutlineDesignServices } from "react-icons/md";
import Link from "next/link";


export default function AboutSection() {
  const [shimmerPosition, setShimmerPosition] = useState(0);
  const intervalRef = useRef(null);
  useEffect(() => {
    // Start shimmer animation
    intervalRef.current = setInterval(() => {
      setShimmerPosition((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 30);

    // Clean up interval on unmount
    return () => {
      clearInterval(intervalRef.current);
    };
  }, []);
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
    <section id="about" className="bg-slate-950 py-24 px-6 md:px-12 text-white relative overflow-hidden isolate">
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
            Welcome to Kyorime
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-400 to-purple-400 mx-auto mb-8"></div>
          <p className="text-gray-300 text-lg max-w-3xl mx-auto">
            Kyorime (きょりめ) is your intelligent career companion. Whether you're just
            starting out or preparing for competitive placements, our platform
            combines AI precision with interactive tools to help you master
            coding, ace interviews, and build professional portfolios.
          </p>
        </motion.div>

        {/* Feature Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[500px]">
          {/* Left: Interactive Feature Deck */}
          <div className="space-y-4">
            {[
              {
                icon: <FaRobot className="w-5 h-5" />,
                title: "AI Adaptive Intelligence",
                desc: "Personalized paths that mold to your career trajectory and skill velocity.",
                color: "from-blue-500/20 to-cyan-500/20",
                border: "border-blue-500/30"
              },
              {
                icon: <MdOutlineDesignServices className="w-5 h-5" />,
                title: "Professional Toolkits",
                desc: "Enterprise-grade resume and portfolio builders with native PDF export.",
                color: "from-purple-500/20 to-indigo-500/20",
                border: "border-purple-500/30"
              },
              {
                icon: <FaRocket className="w-5 h-5" />,
                title: "Accelerated Placements",
                desc: "Mock interviews and skill assessments powered by next-gen industry data.",
                color: "from-amber-500/20 to-orange-500/20",
                border: "border-amber-500/30"
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className={`group p-6 rounded-2xl bg-neutral-900/40 border border-white/5 hover:border-white/10 transition-all cursor-default`}>
                <div className="flex items-center gap-5">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${feature.color} ${feature.border} border`}>
                    {feature.icon}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight">{feature.title}</h4>
                    <p className="text-sm text-gray-400 mt-1 max-w-sm">{feature.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Right: The "Core" Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-blue-500/5 blur-[120px] rounded-full"></div>
            <div className="relative aspect-[4/3] rounded-3xl bg-neutral-900/60 border border-white/5 backdrop-blur-3xl overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/40 to-transparent"></div>

              <div className="p-8 h-full flex flex-col items-center justify-center text-center">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="mb-8"
                >
                  <img src="/logo.png" alt="Kyorime Logo" className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-[0_0_30px_rgba(255,255,255,0.2)]" />
                </motion.div>

                <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                  Built for the <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-400 to-white animate-text-shimmer bg-[length:200%_auto]">
                    Infinite Learner
                  </span>
                </h3>
                <p className="text-sm text-gray-500 max-w-xs uppercase tracking-[0.3em] font-medium opacity-60">
                  ESTD. 2025 // KYORIME AI
                </p>

                {/* Decorative UI elements */}
                <div className="absolute bottom-6 left-6 flex gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                </div>
                <div className="absolute top-6 right-6 font-mono text-[10px] text-white/20 uppercase tracking-widest">
                  Secure Cloud Sync: ON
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
            <Link href="/dashboard">
              <button className="bg-gray-900 hover:bg-gray-800 transition-colors duration-300 text-white font-medium py-3 px-8 rounded-lg cursor-pointer">
                Start Your Journey
              </button>
            </Link>
          </div>
          <p className="text-gray-400 mt-6">
            Join thousands of students accelerating their careers with Kyorime (きょりめ)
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
      <Link href="/dashboard" className="flex items-center justify-center gap-3 cursor-pointer">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <img src="/logo.png" alt="Kyorime (きょりめ) Logo" className="w-10 h-10 object-contain" />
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
          }}
        >
          Kyorime (きょりめ)
        </motion.span>
      </Link>
    </div>
  );
};
