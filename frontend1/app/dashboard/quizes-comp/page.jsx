"use client";

import React, { useState, useEffect, useRef } from "react";
import { SiRoboflow } from "react-icons/si";
import { motion, useMotionValue, useTransform } from "framer-motion";
import {
  IconArrowRight,
  IconLoader2,
  IconSearch,
  IconLayoutGrid,
  IconTrophy,
  IconBrain,
  IconCpu,
  IconMessageCircle,
  IconCalendar,
  IconStar,
  IconEye,
  IconRefresh,
  IconClock,
  IconRocket,
  IconBolt,
  IconTrendingUp,
  IconCode,
  IconQuestionMark,
  IconChartBar,
  IconCheck,
  IconTarget,
} from "@tabler/icons-react";
import QuizStartDialog from "./_components/QuizStartDialog";
import useApi from "@/utils/api";
import { useAuth } from "@/contexts/AuthContext";

function QuizesCompetitions() {
  // State management
  // const [loading, setLoading] = useState(true); // Remove artificial loading
  const [activeTab, setActiveTab] = useState("quizTools");
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchInputRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [selectedQuizTool, setSelectedQuizTool] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [userQuizAttempts, setUserQuizAttempts] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  
  const { realQuizApi } = useApi();
  const { user } = useAuth();

  // Fetch user's quiz attempts
  useEffect(() => {
    const fetchUserQuizzes = async () => {
      try {
        setLoadingQuizzes(true);
        // Use actual userId from auth context, fallback to 'guest' for unauthenticated users
        const userId = user?.id || 'guest';
        const response = await realQuizApi.getUserAttempts(userId);
        if (response.success && response.attempts) {
          setUserQuizAttempts(response.attempts);
        }
      } catch (error) {
        console.error('Error fetching quiz attempts:', error);
      } finally {
        setLoadingQuizzes(false);
      }
    };

    if (activeTab === 'yourQuizes') {
      fetchUserQuizzes();
    }
  }, [activeTab, user]);

// Add these handler functions
const handleOpenQuizDialog = (tool) => {
  // Clear any previous quiz data to prevent auto-opening preview
  localStorage.removeItem("currentQuiz");
  localStorage.removeItem("quizProgress");
  setSelectedQuizTool(tool);
  setIsDialogOpen(true);
};

const handleCloseQuizDialog = () => {
  // Clean up state
  setIsDialogOpen(false);
  setSelectedQuizTool(null);
  
  // Clear localStorage
  localStorage.removeItem("currentQuiz");
  localStorage.removeItem("quizProgress");
  
  // Refetch quiz attempts if on Your Quizzes tab
  if (activeTab === 'yourQuizes') {
    const fetchUserQuizzes = async () => {
      try {
        const userId = user?.id || 'guest';
        const response = await realQuizApi.getUserAttempts(userId);
        if (response.success && response.attempts) {
          setUserQuizAttempts(response.attempts);
        }
      } catch (error) {
        console.error('Error fetching quiz attempts:', error);
      }
    };
    fetchUserQuizzes();
  }
};
  // Animation values
  const pulseValue = useMotionValue(0);
  const pulseOpacity = useTransform(pulseValue, [0, 1], [0.4, 0.8]);
  const pulseScale = useTransform(pulseValue, [0, 0.5, 1], [1, 1.05, 1]);

  useEffect(() => {
    setMounted(true);
    // Remove artificial loading delay
    // const timer = setTimeout(() => {
    //   setLoading(false);
    // }, 1500);
    // return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const pulseAnimation = () => {
      pulseValue.set(0);
      setTimeout(() => {
        pulseValue.set(1);
      }, 100);
    };

    // Start the pulse animation and repeat every 3 seconds
    const pulseInterval = setInterval(pulseAnimation, 3000);
    pulseAnimation(); // Run once immediately

    return () => clearInterval(pulseInterval);
  }, []);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
    exit: {
      opacity: 0,
      transition: { staggerChildren: 0.05, staggerDirection: -1 },
    },
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const textReveal = {
    hidden: { opacity: 0, y: 100 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 50,
        damping: 20,
      },
    },
  };

  const letterAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.08,
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    }),
  };

  const loaderCircleVariants = {
    hidden: { opacity: 0, rotate: 0 },
    visible: {
      opacity: 1,
      rotate: 360,
      transition: {
        duration: 1.5,
        ease: "linear",
        repeat: Infinity,
      },
    },
  };

  const tabVariants = {
    inactive: { opacity: 0.7, y: 0 },
    active: {
      opacity: 1,
      y: 0,
      color: "#06b6d4", // Cyan-500
      borderColor: "#06b6d4",
      transition: { duration: 0.3 },
    },
    hover: {
      y: -2,
      transition: { duration: 0.2 },
    },
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const shimmerEffect = {
    hidden: { x: "-100%" },
    visible: {
      x: "100%",
      transition: {
        repeat: Infinity,
        repeatType: "loop",
        duration: 2,
        ease: "linear",
      },
    },
  };

  const text = "Quizes & Competitions";

  // Mock data for Quiz Tools
  const quizTools = [
    {
      name: "Aptitude & Reasoning Practice",
      description:
        "Enhance your logical and mathematical skills with AI-generated aptitude questions.",
      icon: <IconBrain size={24} />,
      category: "Practice",
      badge: "Popular",
      badgeColor: "bg-purple-500",
    },
    {
      name: "Coding MCQ Practice",
      description:
        "Practice coding concepts and algorithms with real-time feedback and explanations.",
      icon: <IconCode size={24} />,
      category: "Programming",
      badge: "trending",
      badgeColor: "bg-pink-500",
      
    },
    {
      name: "Verbal Ability Practice",
      description:
        "Improve your vocabulary, grammar, and comprehension with custom verbal tests.",
      icon: <IconMessageCircle size={24} />,
      category: "Language",
      badge: "",
    },
    {
      name: "General Knowledge Quiz Generator",
      description:
        "Create custom quizzes on any topic with varying difficulty levels.",
      icon: <IconQuestionMark size={24} />,
      category: "General",
      badge: "new",
      badgeColor:"bg-green-500"
    },
    {
      name: "Data Interpretation Practice",
      description:
        "Practice analyzing charts, graphs, and datasets with AI assistance.",
      icon: <IconChartBar size={24} />,
      category: "Analytics",
      badge: "Pro",
      badgeColor: "bg-amber-500",
    },
  ];

  // Mock data for Competitions
  const competitions = [
    {
      title: "Weekly Coding Challenge",
      category: "Coding",
      difficulty: "Medium",
      status: "Ongoing",
      startDate: "2025-05-08",
      endDate: "2025-05-15",
      participants: 248,
      badge: "Hot",
      badgeColor: "bg-red-500",
    },
    {
      title: "Quantitative Aptitude Tournament",
      category: "Aptitude",
      difficulty: "Hard",
      status: "Not Started",
      startDate: "2025-05-15",
      endDate: "2025-05-22",
      participants: 154,
      badge: "",
    },
    {
      title: "AI Knowledge Test",
      category: "Technical",
      difficulty: "Easy",
      status: "Ongoing",
      startDate: "2025-05-05",
      endDate: "2025-05-12",
      participants: 312,
      badge: "Popular",
      badgeColor: "bg-purple-500",
    },
    {
      title: "Verbal Reasoning Championship",
      category: "Verbal",
      difficulty: "Medium",
      status: "Not Started",
      startDate: "2025-05-20",
      endDate: "2025-05-27",
      participants: 189,
      badge: "New",
      badgeColor: "bg-cyan-500",
    },
    {
      title: "Data Science Hackathon",
      category: "Data",
      difficulty: "Hard",
      status: "Not Started",
      startDate: "2025-06-01",
      endDate: "2025-06-15",
      participants: 215,
      badge: "Premium",
      badgeColor: "bg-amber-500",
    },
    {
      title: "Frontend Development Challenge",
      category: "Coding",
      difficulty: "Medium",
      status: "Ongoing",
      startDate: "2025-05-07",
      endDate: "2025-05-14",
      participants: 276,
      badge: "",
    },
  ];

  // Mock data for User's Quizes
  const userQuizes = [
    {
      title: "Advanced JavaScript Concepts",
      toolUsed: "Coding Questions Practice",
      dateTaken: "2025-05-07",
      score: "85%",
      timeTaken: "32min",
    },
    {
      title: "Numerical Reasoning Test",
      toolUsed: "Aptitude & Reasoning Practice",
      dateTaken: "2025-05-05",
      score: "72%",
      timeTaken: "45min",
    },
    {
      title: "English Vocabulary Challenge",
      toolUsed: "Verbal Ability Practice",
      dateTaken: "2025-05-02",
      score: "90%",
      timeTaken: "28min",
    },
    {
      title: "Data Structures & Algorithms",
      toolUsed: "Coding Questions Practice",
      dateTaken: "2025-04-28",
      score: "68%",
      timeTaken: "52min",
    },
    {
      title: "General Science Quiz",
      toolUsed: "General Knowledge Quiz Generator",
      dateTaken: "2025-04-25",
      score: "78%",
      timeTaken: "24min",
    },
    {
      title: "SQL Database Queries",
      toolUsed: "Technical Interview Simulator",
      dateTaken: "2025-04-22",
      score: "92%",
      timeTaken: "38min",
    },
  ];

  // Mock data for User's Competitions
  const userCompetitions = [
    {
      title: "March Coding Competition",
      category: "Coding",
      dateTaken: "2025-03-15",
      position: "12th",
      totalParticipants: 248,
      score: "780 pts",
    },
    {
      title: "Spring Aptitude Challenge",
      category: "Aptitude",
      dateTaken: "2025-04-10",
      position: "5th",
      totalParticipants: 176,
      score: "920 pts",
    },
    {
      title: "Technical Quiz Showdown",
      category: "Technical",
      dateTaken: "2025-04-25",
      position: "8th",
      totalParticipants: 312,
      score: "845 pts",
    },
    {
      title: "Weekly JavaScript Challenge",
      category: "Coding",
      dateTaken: "2025-05-01",
      position: "3rd",
      totalParticipants: 189,
      score: "950 pts",
    },
    {
      title: "Data Analysis Competition",
      category: "Data",
      dateTaken: "2025-04-18",
      position: "15th",
      totalParticipants: 215,
      score: "720 pts",
    },
    {
      title: "Verbal Reasoning Tournament",
      category: "Verbal",
      dateTaken: "2025-03-28",
      position: "7th",
      totalParticipants: 154,
      score: "860 pts",
    },
  ];

  // Get the active content based on the current tab
  const getActiveContent = () => {
    const filteredData = {
      quizTools: quizTools.filter(
        (tool) =>
          tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tool.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tool.category.toLowerCase().includes(searchTerm.toLowerCase())
      ),
      competitions: competitions.filter(
        (comp) =>
          comp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          comp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          comp.difficulty.toLowerCase().includes(searchTerm.toLowerCase()) ||
          comp.status.toLowerCase().includes(searchTerm.toLowerCase())
      ),
      yourQuizes: userQuizes.filter(
        (quiz) =>
          quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          quiz.toolUsed.toLowerCase().includes(searchTerm.toLowerCase()) ||
          quiz.dateTaken.includes(searchTerm.toLowerCase())
      ),
      yourCompetitions: userCompetitions.filter(
        (comp) =>
          comp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          comp.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          comp.dateTaken.includes(searchTerm.toLowerCase())
      ),
    };

    switch (activeTab) {
      case "quizTools":
        return <QuizToolsGrid tools={filteredData.quizTools} />;
      case "competitions":
        return <CompetitionsGrid competitions={filteredData.competitions} />;
      case "yourQuizes":
        if (loadingQuizzes) {
          return (
            <div className="flex items-center justify-center py-20">
              <IconLoader2 className="animate-spin text-cyan-400" size={48} />
              <span className="ml-4 text-gray-400">Loading your quizzes...</span>
            </div>
          );
        }
        return <YourQuizesGrid quizes={userQuizAttempts} />;
      case "yourCompetitions":
        return (
          <YourCompetitionsGrid competitions={filteredData.yourCompetitions} />
        );
      default:
        return <QuizToolsGrid tools={filteredData.quizTools} />;
    }
  };

  // Badge component
  const Badge = ({ text, color }) => {
    if (!text) return null;

    return (
      <motion.span
        className={`${color} text-white text-xs px-2 py-1 rounded-full absolute top-2 right-2`}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 20 }}
      >
        {text === "Popular" && <IconStar size={12} className="inline mr-1" />}
        {text === "New" && <IconBolt size={12} className="inline mr-1" />}
        {text === "Trending" && (
          <IconTrendingUp size={12} className="inline mr-1" />
        )}
        {text === "Hot" && <IconRocket size={12} className="inline mr-1" />}
        {text}
      </motion.span>
    );
  };

  // Remove loading state - no longer needed
  // if (loading) {
  //   return (
  //     <div className="flex flex-col items-center justify-center h-screen w-full bg-neutral-900">
  //       ...loading content removed...
  //     </div>
  //   );
  // }


  // <>
  // <QuizResults/>
  // <QuizInterface/>
  // <QuizPreview/>
  // <QuizStartDialog />
  // </>

  
  
  // Your Quizes Grid Component
  const QuizToolsGrid = ({ tools }) => (
  <motion.div
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    variants={containerVariants}
    initial="hidden"
    animate="visible"
  >
    {tools.map((tool, index) => (
      <motion.div
        key={tool.name}
        variants={cardVariants}
        whileHover={{
          scale: 1.03,
          transition: { type: "spring", stiffness: 400, damping: 10 },
        }}
        onClick={() => handleOpenQuizDialog(tool)}  // Add onClick handler here
        className="relative cursor-pointer group"
      >
        <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 p-8 rounded-xl shadow-lg border border-neutral-800 h-full relative overflow-hidden">
          {/* Shimmer effect on hover */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 group-hover:opacity-100"
            variants={shimmerEffect}
            initial="hidden"
            animate="visible"
          />

          {/* Badge */}
          <Badge text={tool.badge} color={tool.badgeColor} />

          <motion.div
            className="flex items-center mb-3"
            whileHover={{ x: 5 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <span className="text-cyan-400 mr-2">{tool.icon}</span>
            <h3 className="text-xl font-semibold text-white group-hover:text-cyan-400 transition-colors">
              {tool.name}
            </h3>
          </motion.div>

          <p className="text-gray-400 mt-2 text-sm">{tool.description}</p>

          <div className="mt-3 text-xs font-medium text-cyan-500/70 uppercase tracking-wider">
            {tool.category}
          </div>

          <motion.div
            className="mt-4 text-cyan-400 text-sm flex items-center font-medium opacity-0 group-hover:opacity-100"
            initial={{ y: 10 }}
            whileHover={{ y: 0 }}
            transition={{ duration: 0.2 }}
          >
            Try now
            <IconArrowRight className="h-4 w-4 ml-1" />
          </motion.div>
        </div>
      </motion.div>
    ))}
    {isDialogOpen && selectedQuizTool && (
      <QuizStartDialog 
        key={selectedQuizTool.name} 
        quizTool={selectedQuizTool} 
        onClose={handleCloseQuizDialog}
      />
    )}
  </motion.div>
);


// Competitions Grid Component
const CompetitionsGrid = ({ competitions }) => (
  <motion.div
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    variants={containerVariants}
    initial="hidden"
    animate="visible"
  >
    {competitions.map((comp, index) => (
      <motion.div
        key={`${comp.title}-${index}`}
        variants={cardVariants}
        whileHover={{
          scale: 1.03,
          transition: { type: "spring", stiffness: 400, damping: 10 },
        }}
        className="relative cursor-pointer group"
      >
        <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 p-6 rounded-xl shadow-lg border border-neutral-800 h-full relative overflow-hidden">
          {/* Shimmer effect on hover */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 group-hover:opacity-100"
            variants={shimmerEffect}
            initial="hidden"
            animate="visible"
          />

          {/* Badge */}
          <Badge text={comp.badge} color={comp.badgeColor} />

          {/* Status Badge */}
          <div className={`absolute top-2 left-2 px-3 py-1 rounded-full text-xs font-bold ${
            comp.status === "Ongoing" 
              ? "bg-green-500/20 text-green-400 border border-green-500/30" 
              : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
          }`}>
            {comp.status}
          </div>

          <h3 className="text-xl font-semibold text-white group-hover:text-cyan-400 transition-colors mt-8">
            {comp.title}
          </h3>

          <div className="mt-4 space-y-2 text-sm text-gray-400">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <IconBrain size={16} className="mr-2 text-cyan-400" />
                <span>{comp.category}</span>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                comp.difficulty === "Easy" ? "bg-green-500/20 text-green-400" :
                comp.difficulty === "Medium" ? "bg-yellow-500/20 text-yellow-400" :
                "bg-red-500/20 text-red-400"
              }`}>
                {comp.difficulty}
              </span>
            </div>

            <div className="flex items-center">
              <IconCalendar size={16} className="mr-2 text-cyan-400" />
              <span>
                {new Date(comp.startDate).toLocaleDateString()} - {new Date(comp.endDate).toLocaleDateString()}
              </span>
            </div>

            <div className="flex items-center">
              <IconTrophy size={16} className="mr-2 text-amber-400" />
              <span>{comp.participants} Participants</span>
            </div>
          </div>

          {/* Action button on hover */}
          <motion.div
            className="mt-4 text-cyan-400 text-sm flex items-center font-medium opacity-0 group-hover:opacity-100"
            initial={{ y: 10 }}
            whileHover={{ y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {comp.status === "Ongoing" ? "Join Now" : "Register"}
            <IconArrowRight className="h-4 w-4 ml-1" />
          </motion.div>
        </div>
      </motion.div>
    ))}
  </motion.div>
);


const YourQuizesGrid = ({ quizes }) => {
  if (quizes.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-20"
      >
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <IconBrain size={80} className="mx-auto text-gray-600 mb-4" />
        </motion.div>
        <h3 className="text-2xl font-bold text-gray-300 mb-2">No Quizzes Taken Yet</h3>
        <p className="text-gray-500 mb-6">Start your learning journey by taking a quiz!</p>
        <motion.button
          onClick={() => setActiveTab('quizTools')}
          className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg font-medium"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Browse Quiz Tools
        </motion.button>
      </motion.div>
    );
  }

  return (
  <motion.div
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    variants={containerVariants}
    initial="hidden"
    animate="visible"
  >
    {quizes.map((attempt, index) => {
      const quiz = attempt.quizzes || {};
      const percentage = attempt.percentage || 0;
      const status = percentage >= 75 ? 'Excellent' : percentage >= 50 ? 'Good' : 'Needs Work';
      const statusColor = percentage >= 75 ? 'text-green-400' : percentage >= 50 ? 'text-blue-400' : 'text-amber-400';
      const bgGradient = percentage >= 75 
        ? 'from-green-500/10 via-neutral-900 to-neutral-950' 
        : percentage >= 50 
        ? 'from-blue-500/10 via-neutral-900 to-neutral-950' 
        : 'from-amber-500/10 via-neutral-900 to-neutral-950';
      const borderColor = percentage >= 75 ? 'border-green-500/30' : percentage >= 50 ? 'border-blue-500/30' : 'border-amber-500/30';

      return (
      <motion.div
        key={attempt.id || index}
        variants={cardVariants}
        whileHover={{
          scale: 1.03,
          y: -5,
          transition: { type: "spring", stiffness: 400, damping: 10 },
        }}
        className="relative cursor-pointer group"
      >
        <div className={`bg-gradient-to-br ${bgGradient} p-6 rounded-xl shadow-xl border ${borderColor} hover:border-cyan-500/50 h-full relative overflow-hidden transition-all duration-300`}>
          {/* Animated gradient shimmer on hover */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 group-hover:opacity-100"
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "linear"
            }}
          />

          {/* Trophy Score Badge */}
          <div className={`absolute top-4 right-4 flex items-center space-x-1 px-3 py-1.5 rounded-full bg-gradient-to-r ${
            percentage >= 75 ? 'from-green-500/20 to-green-600/20 border border-green-500' :
            percentage >= 50 ? 'from-blue-500/20 to-blue-600/20 border border-blue-500' :
            'from-amber-500/20 to-amber-600/20 border border-amber-500'
          } backdrop-blur-sm shadow-lg`}>
            <IconTrophy size={14} className={statusColor} />
            <span className={`text-sm font-bold ${statusColor}`}>{percentage.toFixed(0)}%</span>
          </div>

          <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors pr-24 mb-4">
            {quiz.title || 'Quiz'}
          </h3>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-neutral-800/50 backdrop-blur-sm p-3 rounded-lg border border-neutral-700">
              <div className="flex items-center mb-1">
                <IconBrain size={14} className="mr-1.5 text-cyan-400" />
                <span className="text-xs text-gray-400">Topic</span>
              </div>
              <p className="text-sm font-semibold text-white truncate">{quiz.topic || 'General'}</p>
            </div>

            <div className="bg-neutral-800/50 backdrop-blur-sm p-3 rounded-lg border border-neutral-700">
              <div className="flex items-center mb-1">
                <IconTarget size={14} className="mr-1.5 text-purple-400" />
                <span className="text-xs text-gray-400">Difficulty</span>
              </div>
              <p className="text-sm font-semibold text-white capitalize">{quiz.difficulty || 'Medium'}</p>
            </div>

            <div className="bg-neutral-800/50 backdrop-blur-sm p-3 rounded-lg border border-neutral-700">
              <div className="flex items-center mb-1">
                <IconCalendar size={14} className="mr-1.5 text-pink-400" />
                <span className="text-xs text-gray-400">Date</span>
              </div>
              <p className="text-sm font-semibold text-white">
                {new Date(attempt.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
            </div>

            <div className="bg-neutral-800/50 backdrop-blur-sm p-3 rounded-lg border border-neutral-700">
              <div className="flex items-center mb-1">
                <IconClock size={14} className="mr-1.5 text-amber-400" />
                <span className="text-xs text-gray-400">Time</span>
              </div>
              <p className="text-sm font-semibold text-white">
                {attempt.time_taken ? `${Math.floor(attempt.time_taken / 60)}m ${attempt.time_taken % 60}s` : 'N/A'}
              </p>
            </div>
          </div>

          {/* Score Bar */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-gray-400">Score</span>
              <span className={`text-xs font-bold ${statusColor}`}>{attempt.score}/{attempt.total_points}</span>
            </div>
            <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className={`h-full rounded-full ${
                  percentage >= 75 ? 'bg-gradient-to-r from-green-500 to-green-400' :
                  percentage >= 50 ? 'bg-gradient-to-r from-blue-500 to-blue-400' :
                  'bg-gradient-to-r from-amber-500 to-amber-400'
                }`}
              />
            </div>
          </div>

          {/* Status Badge */}
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusColor} ${
            percentage >= 75 ? 'bg-green-500/10 border border-green-500/30' :
            percentage >= 50 ? 'bg-blue-500/10 border border-blue-500/30' :
            'bg-amber-500/10 border border-amber-500/30'
          }`}>
            <IconCheck size={12} className="mr-1" />
            {status}
          </div>

          {/* Hover Overlay with Actions */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-black/95 via-neutral-900/95 to-black/95 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            initial={{ opacity: 0 }}
          >
            <div className="flex flex-col space-y-3 w-full px-6">
              <motion.button
                onClick={() => {
                  alert('View results feature coming soon!');
                }}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-4 py-3 rounded-lg flex items-center justify-center w-full font-semibold shadow-lg shadow-cyan-500/30"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <IconEye size={18} className="mr-2" />
                View Detailed Results
              </motion.button>

              <motion.button
                onClick={() => {
                  handleOpenQuizDialog({
                    name: quiz.title,
                    category: quiz.topic,
                    difficulty: quiz.difficulty,
                  });
                }}
                className="bg-neutral-700 hover:bg-neutral-600 text-white px-4 py-3 rounded-lg flex items-center justify-center w-full font-semibold border border-neutral-600"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <IconRefresh size={18} className="mr-2" />
                Retake Quiz
              </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.div>
      );
    })}
  </motion.div>
  );
};

  // Your Competitions Grid Component
  const YourCompetitionsGrid = ({ competitions }) => (
    <motion.div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {competitions.map((competition, index) => (
        <motion.div
          key={`${competition.title}-${index}`}
          variants={cardVariants}
          whileHover={{
            scale: 1.03,
            transition: { type: "spring", stiffness: 400, damping: 10 },
          }}
          className="relative cursor-pointer group"
        >
          <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 p-5 rounded-xl shadow-lg border border-neutral-800 h-full relative overflow-hidden">
            {/* Shimmer effect on hover */}
            <motion.div
              className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 group-hover:opacity-100"
              variants={shimmerEffect}
              initial="hidden"
              animate="visible"
            />

            <h3 className="text-xl font-semibold text-white group-hover:text-cyan-400 transition-colors">
              {competition.title}
            </h3>

            <div className="mt-3">
              <span className="bg-neutral-800 text-gray-300 text-xs px-2 py-1 rounded">
                {competition.category}
              </span>
            </div>

            <div className="mt-3 text-sm text-gray-400">
              <div className="flex items-center">
                <IconCalendar size={16} className="mr-1 text-cyan-400" />
                <span>
                  Completed on:{" "}
                  {new Date(competition.dateTaken).toLocaleDateString()}
                </span>
              </div>

              <div className="flex justify-between mt-2">
                <div className="flex items-center">
                  <IconTrophy size={16} className="mr-1 text-amber-400" />
                  <span>
                    Rank: {competition.position} of{" "}
                    {competition.totalParticipants}
                  </span>
                </div>

                <div className="flex items-center">
                  <IconStar size={16} className="mr-1 text-cyan-400" />
                  <span>{competition.score}</span>
                </div>
              </div>
            </div>

            {/* Action button on hover */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 opacity-0 group-hover:opacity-100 transition-opacity"
              initial={{ opacity: 0 }}
              whileHover={{ opacity: 1 }}
            >
              <motion.button
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg flex items-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <IconEye size={18} className="mr-1" />
                View Results
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 to-neutral-950 pb-16">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute w-full h-full">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-cyan-500/5"
              style={{
                width: Math.random() * 300 + 100,
                height: Math.random() * 300 + 100,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                x: [0, Math.random() * 50 - 25],
                y: [0, Math.random() * 50 - 25],
                opacity: [0.1, 0.3, 0.1],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                repeatType: "reverse",
              }}
            />
          ))}
        </div>
      </div>

      {/* Header Section */}
      <motion.div
        className="bg-gradient-to-r from-neutral-800/90 to-neutral-900/90 backdrop-blur-sm text-white p-10 shadow-2xl rounded-b-3xl lg:rounded-b-[50px] border-b border-cyan-500/30"
        variants={headerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center">
              <motion.div
                className="mr-4 p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-lg"
                animate={{
                  rotate: [0, 10, -10, 10, 0],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  repeatType: "loop",
                  ease: "easeInOut",
                }}
              >
                <SiRoboflow className="text-4xl text-white" />
              </motion.div>
              <div>
                <motion.div className="flex items-baseline">
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-white to-cyan-300 bg-clip-text text-transparent flex">
                    {text.split("").map((char, index) => (
                      <motion.span
                        key={index}
                        variants={letterAnimation}
                        initial="hidden"
                        animate="visible"
                        custom={index}
                      >
                        {char}
                      </motion.span>
                    ))}
                  </h1>
                  <motion.span
                    className="ml-3 text-xs uppercase tracking-wider font-bold bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded"
                    animate={{
                      backgroundColor: [
                        "rgba(6, 182, 212, 0.2)",
                        "rgba(6, 182, 212, 0.4)",
                        "rgba(6, 182, 212, 0.2)",
                      ],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    Supercharged
                  </motion.span>
                </motion.div>
                <p className="text-gray-300 mt-2 text-lg">
                  Practice and showcase your skills with our interactive quizzes
                  and competitive challenges. From coding challenges to aptitude
                  tests, elevate your learning and test your knowledge against
                  peers in real-time competitions.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                  className="bg-neutral-800/80 border border-neutral-700 rounded-lg pl-4 pr-10 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-white"
                />
                <motion.span
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  animate={{
                    scale: isSearchFocused ? 1.2 : 1,
                    color: isSearchFocused
                      ? "rgba(6, 182, 212, 1)"
                      : "rgba(156, 163, 175, 1)",
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <IconSearch className="w-5 h-5" />
                </motion.span>
              </div>
            </div>
          </div>

          {/* Feature Highlights */}
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Feature 1 */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
            >
              <motion.div
                className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center mb-3 text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconBrain className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">AI-Powered Practice</h3>
              <p className="text-gray-400 text-sm mt-1">
                Custom questions adapted to your skill level
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
            >
              <motion.div
                className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconTrophy className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Live Competitions</h3>
              <p className="text-gray-400 text-sm mt-1">
                Compete with others in real-time challenges
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
            >
              <motion.div
                className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mb-3 text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconCpu className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Technical Interviews</h3>
              <p className="text-gray-400 text-sm mt-1">
                Prepare for technical interviews with simulations
              </p>
            </motion.div>

            {/* Feature 4 */}
            <motion.div
              className="bg-gradient-to-br from-neutral-800 to-neutral-900 p-4 rounded-xl border border-neutral-700 shadow-lg group"
              whileHover={{
                scale: 1.05,
                transition: { type: "spring", stiffness: 400, damping: 10 },
              }}
            >
              <motion.div
                className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mb-3 text-green-400 group-hover:bg-green-500 group-hover:text-white transition-all"
                whileHover={{ rotate: 10 }}
              >
                <IconChartBar className="h-5 w-5" />
              </motion.div>
              <h3 className="font-semibold text-white">Performance Tracking</h3>
              <p className="text-gray-400 text-sm mt-1">
                Monitor your progress with detailed analytics
              </p>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <motion.div
          variants={textReveal}
          initial="hidden"
          animate="visible"
          className="mb-6"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <h2 className="text-2xl font-bold text-white">
              Explore Our Quizzes & Competitions
            </h2>

            {/* Navigation Tabs */}
            <div className="flex space-x-1 mt-4 sm:mt-0 bg-neutral-800/50 p-1 rounded-lg border border-neutral-700">
              {[
                {
                  id: "quizTools",
                  label: "Quiz Tools",
                  icon: <IconBrain size={16} />,
                },
                {
                  id: "competitions",
                  label: "Competitions",
                  icon: <IconTrophy size={16} />,
                },
                {
                  id: "yourQuizes",
                  label: "Your Quizzes",
                  icon: <IconStar size={16} />,
                },
                {
                  id: "yourCompetitions",
                  label: "Your Competitions",
                  icon: <IconChartBar size={16} />,
                },
              ].map((tab) => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  variants={tabVariants}
                  initial="inactive"
                  animate={activeTab === tab.id ? "active" : "inactive"}
                  whileHover="hover"
                  className={`px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1 transition-all duration-300 ${
                    activeTab === tab.id
                      ? "text-cyan-400 bg-cyan-500/10 border-b-2 border-cyan-500"
                      : "text-gray-400 hover:text-white border-b-2 border-transparent"
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Render the active content */}
        {getActiveContent()}
      </div>
    </div>
  );
}

export default QuizesCompetitions;

