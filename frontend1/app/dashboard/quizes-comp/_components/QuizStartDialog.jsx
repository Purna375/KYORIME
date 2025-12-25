import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconArrowRight,
  IconX,
  IconArrowLeft,
  IconClock,
  IconFlag,
  IconCheck,
  IconQuestionMark,
  IconSparkles,
  IconTarget,
  IconTrophy,
} from "@tabler/icons-react";
import useApi from "@/utils/api";
import { useAuth } from "@/contexts/AuthContext";
import QuizInterface from "./QuizInterface";

// Mock question generator for testing
const generateMockQuestions = (topic, difficulty, numQuestions) => {
  const questions = [];
  const questionTypes = {
    "Aptitude & Reasoning": [
      { question: "If 5 men can complete a work in 10 days, how many days will 10 men take?", options: ["5 days", "10 days", "15 days", "20 days"], correctAnswer: 0 },
      { question: "What is the next number in the sequence: 2, 6, 12, 20, 30, ?", options: ["40", "42", "44", "46"], correctAnswer: 1 },
      { question: "A train travels 60 km in 1 hour. How far will it travel in 2.5 hours?", options: ["120 km", "140 km", "150 km", "160 km"], correctAnswer: 2 },
      { question: "If A:B = 2:3 and B:C = 4:5, what is A:C?", options: ["8:15", "6:15", "8:12", "10:15"], correctAnswer: 0 },
      { question: "The average of 5 numbers is 20. If one number is excluded, the average becomes 18. What is the excluded number?", options: ["24", "26", "28", "30"], correctAnswer: 2 }
    ],
    "Coding": [
      { question: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], correctAnswer: 1 },
      { question: "Which data structure uses LIFO principle?", options: ["Queue", "Stack", "Array", "Tree"], correctAnswer: 1 },
      { question: "What does 'DOM' stand for in JavaScript?", options: ["Data Object Model", "Document Object Model", "Digital Object Management", "Document Oriented Model"], correctAnswer: 1 },
      { question: "Which sorting algorithm has the best average case time complexity?", options: ["Bubble Sort", "Quick Sort", "Insertion Sort", "Selection Sort"], correctAnswer: 1 },
      { question: "What is the output of: console.log(typeof [])?", options: ["array", "object", "undefined", "null"], correctAnswer: 1 }
    ],
    "Verbal": [
      { question: "Choose the correct synonym for 'Eloquent':", options: ["Silent", "Articulate", "Boring", "Confused"], correctAnswer: 1 },
      { question: "Identify the antonym of 'Abundant':", options: ["Plentiful", "Scarce", "Rich", "Full"], correctAnswer: 1 },
      { question: "Complete the idiom: 'A blessing in ___'", options: ["time", "disguise", "place", "sight"], correctAnswer: 1 },
      { question: "Which is grammatically correct?", options: ["He don't like it", "He doesn't likes it", "He doesn't like it", "He not like it"], correctAnswer: 2 },
      { question: "Choose the correct spelling:", options: ["Occassion", "Occasion", "Ocassion", "Ocasion"], correctAnswer: 1 }
    ],
    "General": [
      { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], correctAnswer: 1 },
      { question: "Who painted the Mona Lisa?", options: ["Vincent van Gogh", "Leonardo da Vinci", "Pablo Picasso", "Michelangelo"], correctAnswer: 1 },
      { question: "What is the capital of Australia?", options: ["Sydney", "Canberra", "Melbourne", "Perth"], correctAnswer: 1 },
      { question: "Which year did World War II end?", options: ["1943", "1944", "1945", "1946"], correctAnswer: 2 },
      { question: "What is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], correctAnswer: 3 }
    ]
  };

  // Determine question category
  let categoryQuestions = questionTypes["General"];
  if (topic.toLowerCase().includes("aptitude") || topic.toLowerCase().includes("reasoning") || topic.toLowerCase().includes("probability")) {
    categoryQuestions = questionTypes["Aptitude & Reasoning"];
  } else if (topic.toLowerCase().includes("code") || topic.toLowerCase().includes("programming") || topic.toLowerCase().includes("javascript") || topic.toLowerCase().includes("algorithm")) {
    categoryQuestions = questionTypes["Coding"];
  } else if (topic.toLowerCase().includes("verbal") || topic.toLowerCase().includes("grammar") || topic.toLowerCase().includes("vocabulary")) {
    categoryQuestions = questionTypes["Verbal"];
  }

  // Generate questions
  for (let i = 0; i < numQuestions; i++) {
    const baseQuestion = categoryQuestions[i % categoryQuestions.length];
    questions.push({
      id: i + 1,
      question: `${baseQuestion.question}`,
      options: baseQuestion.options,
      correctAnswer: baseQuestion.correctAnswer,
      difficulty: difficulty
    });
  }

  return questions;
};

// QuizStartDialog Component
const QuizStartDialog = ({ quizTool, onClose }) => {
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [numQuestions, setNumQuestions] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [showInterface, setShowInterface] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizId, setQuizId] = useState(null);
  const { quizApi, realQuizApi } = useApi();
  const { user } = useAuth();

  // Lock body scroll when dialog is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.style.height = '100vh';
    
    // Clear any previous quiz data when dialog opens
    localStorage.removeItem("currentQuiz");
    localStorage.removeItem("quizProgress");
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.height = '';
    };
  }, []);

  // Check for saved quiz in localStorage on component mount
  // DISABLED: We want fresh start each time to avoid confusion
  // useEffect(() => {
  //   const savedQuiz = localStorage.getItem("currentQuiz");
  //   if (savedQuiz) {
  //     try {
  //       const quizData = JSON.parse(savedQuiz);
  //       // Only restore if it's for the SAME quiz tool
  //       if (quizData.quizTool.name === quizTool.name) {
  //         setTopic(quizData.topic);
  //         setDifficulty(quizData.difficulty);
  //         setNumQuestions(quizData.numberOfQuestions.toString());
  //         // If there are questions stored, use them
  //         if (quizData.questions && quizData.questions.length > 0) {
  //           setQuizQuestions(quizData.questions);
  //           setShowPreview(true);
  //         }
  //       }
  //     } catch (error) {
  //       console.error("Error parsing saved quiz:", error);
  //       localStorage.removeItem("currentQuiz");
  //     }
  //   }
  // }, [quizTool]);

  const handleCreateQuiz = async () => {
    if (!topic.trim()) return;

    try {
      setIsLoading(true);

      // Get number of questions (default to 10, max 30)
      const questionCount = numQuestions ? Math.min(parseInt(numQuestions), 30) : 10;
      
      // Call backend API to generate quiz
      const response = await realQuizApi.generate({
        topic,
        difficulty: difficulty.toLowerCase(),
        numQuestions: questionCount,
        timeLimit: questionCount * 60, // 1 minute per question
        userId: user?.id || 'guest',
      });

      if (!response.success) {
        throw new Error('Failed to generate quiz');
      }

      // Store quiz ID
      const generatedQuizId = response.quiz.id;
      setQuizId(generatedQuizId);

      // Fetch questions (without correct answers)
      const questionsResponse = await realQuizApi.getQuestions(generatedQuizId);
      
      if (!questionsResponse.success) {
        throw new Error('Failed to fetch questions');
      }

      // Convert questions to format expected by QuizInterface
      const formattedQuestions = questionsResponse.questions.map((q, index) => ({
        id: q.id,
        question: q.question_text,
        options: q.options,
        correctAnswer: null, // Hide correct answer during quiz
        difficulty: difficulty,
        points: q.points || 1,
      }));

      setQuizQuestions(formattedQuestions);
      
      // Store quiz info in localStorage for resume functionality
      const resumeData = {
        quizId: generatedQuizId,
        quizTool: {
          name: quizTool.name,
          category: quizTool.category,
        },
        topic,
        difficulty,
        numberOfQuestions: questionCount,
        timeLimit: questionCount * 60,
      };
      
      localStorage.setItem("currentQuiz", JSON.stringify(resumeData));
      setShowPreview(true);
    } catch (error) {
      console.error("Failed to create quiz:", error);
      alert("Failed to generate quiz. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartQuiz = () => {
    console.log('[DEBUG] handleStartQuiz called');
    console.log('[DEBUG] Current showInterface:', showInterface);
    console.log('[DEBUG] Current showPreview:', showPreview);
    
    // Clear localStorage to prevent auto-restore on next open
    localStorage.removeItem("currentQuiz");
    setShowInterface(true);
    
    console.log('[DEBUG] setShowInterface(true) called');
  };

  const handleBack = () => {
    setShowPreview(false);
  };

  const quizInfo = {
    quizTool,
    topic,
    difficulty,
    numberOfQuestions: numQuestions ? parseInt(numQuestions) : 30,
  };

  return (
    <>
      {console.log('[DEBUG] Render - showInterface:', showInterface, 'showPreview:', showPreview)}
      {showInterface ? (
        <QuizInterface
          quizInfo={{ ...quizInfo, quizId }}
          questions={quizQuestions}
          onClose={() => {
            console.log('[DEBUG] QuizInterface onClose called');
            setShowInterface(false);
            onClose();
          }}
          onComplete={(result) => {
            console.log("Quiz completed", result);
            // Clean up localStorage
            localStorage.removeItem("currentQuiz");
            localStorage.removeItem("quizProgress");
            // Don't close here - let QuizResults component handle the close
            // Results will be shown by QuizInterface's state management
          }}
        />
      ) : showPreview ? (
        <QuizPreview
          quizInfo={quizInfo}
          questions={quizQuestions}
          onBack={handleBack}
          onStartQuiz={handleStartQuiz}
        />
      ) : (
        <motion.div
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[9998] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 rounded-2xl border border-cyan-500/30 shadow-2xl p-8 w-full max-w-lg relative overflow-hidden"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            {/* Animated background */}
            <motion.div
              className="absolute inset-0 opacity-10"
              animate={{
                background: [
                  "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                  "radial-gradient(circle at 100% 100%, #3b82f6 0%, transparent 50%)",
                  "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                ],
              }}
              transition={{ duration: 5, repeat: Infinity }}
            />

            <div className="relative z-10">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center">
                  <motion.div
                    className="w-12 h-12 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center mr-3"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    <span className="text-cyan-400 text-2xl">{quizTool.icon}</span>
                  </motion.div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {quizTool.name}
                    </h2>
                    <p className="text-gray-400 text-sm">{quizTool.category}</p>
                  </div>
                </div>
                <motion.button
                  onClick={onClose}
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  className="text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-neutral-700"
                >
                  <IconX size={24} />
                </motion.button>
              </div>

              <div className="mb-6">
                <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                  Create a custom quiz to practice your{" "}
                  {quizTool.category.toLowerCase()} skills. Choose your topic,
                  difficulty level, and number of questions.
                </p>

                {/* Form Fields with enhanced design */}
                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="topic"
                      className="flex items-center text-sm font-medium text-gray-300 mb-2"
                    >
                      <IconTarget size={16} className="mr-2 text-cyan-400" />
                      Topic
                    </label>
                    <input
                      type="text"
                      id="topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder={`E.g., ${
                        quizTool.name === "Aptitude & Reasoning Practice"
                          ? "Probability and Statistics"
                          : quizTool.name === "Coding MCQ Practice"
                          ? "JavaScript Fundamentals"
                          : quizTool.name === "Verbal Ability Practice"
                          ? "Grammar and Vocabulary"
                          : quizTool.name === "General Knowledge Quiz Generator"
                          ? "World History"
                          : "Data Visualization"
                      }`}
                      className="w-full px-4 py-3 bg-neutral-700/50 border border-neutral-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="numberOfQuestions"
                      className="flex items-center text-sm font-medium text-gray-300 mb-2"
                    >
                      <IconQuestionMark size={16} className="mr-2 text-cyan-400" />
                      Number of Questions (Optional)
                    </label>
                    <input
                      type="number"
                      id="numberOfQuestions"
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(e.target.value)}
                      placeholder="Default: 30"
                      className="w-full px-4 py-3 bg-neutral-700/50 border border-neutral-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="difficulty"
                      className="flex items-center text-sm font-medium text-gray-300 mb-2"
                    >
                      <IconTrophy size={16} className="mr-2 text-cyan-400" />
                      Difficulty Level
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {["Easy", "Medium", "Hard"].map((level) => (
                        <motion.button
                          key={level}
                          type="button"
                          onClick={() => setDifficulty(level)}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`py-3 px-4 rounded-lg font-medium transition-all ${
                            difficulty === level
                              ? level === "Easy"
                                ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/30"
                                : level === "Medium"
                                ? "bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-lg shadow-yellow-500/30"
                                : "bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-lg shadow-red-500/30"
                              : "bg-neutral-700/50 border border-neutral-600 text-gray-400 hover:bg-neutral-700"
                          }`}
                        >
                          {level}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: !topic.trim() || isLoading ? 1 : 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCreateQuiz}
                disabled={!topic.trim() || isLoading}
                className={`w-full py-4 rounded-lg font-medium flex items-center justify-center text-lg ${
                  !topic.trim() || isLoading
                    ? "bg-neutral-600 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg shadow-cyan-500/30"
                }`}
              >
                {isLoading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="mr-2"
                    >
                      ⏳
                    </motion.div>
                    Generating Quiz...
                  </>
                ) : (
                  <>
                    <IconSparkles className="mr-2" size={20} />
                    Create Quiz
                    <IconArrowRight className="ml-2" size={20} />
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
};

const QuizPreview = ({ quizInfo, questions = [], onBack, onStartQuiz }) => {
  // Ensure questions is always an array
  const questionCount = questions?.length || 0;
  const timeLimit = Math.ceil(questionCount * 2);

  return (
    <motion.div
      className="fixed inset-0 bg-neutral-950 z-[9999] flex flex-col overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Enhanced Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-neutral-800 via-neutral-900 to-neutral-800 p-6 border-b border-cyan-500/30 shadow-lg relative overflow-hidden">
        {/* Animated background */}
        <motion.div
          className="absolute inset-0 opacity-10"
          animate={{
            background: [
              "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
              "radial-gradient(circle at 100% 100%, #3b82f6 0%, transparent 50%)",
              "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
            ],
          }}
          transition={{ duration: 5, repeat: Infinity }}
        />

        <div className="flex items-center relative z-10">
          <motion.button
            onClick={onBack}
            whileHover={{ scale: 1.1, x: -5 }}
            whileTap={{ scale: 0.9 }}
            className="mr-4 text-gray-400 hover:text-white transition-colors p-2 rounded-full hover:bg-neutral-700"
          >
            <IconArrowLeft size={24} />
          </motion.button>
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center mr-3">
              <IconSparkles size={24} className="text-cyan-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {quizInfo.quizTool.name}
              </h2>
              <p className="text-gray-400 text-sm">{quizInfo.quizTool.category}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 p-8 overflow-auto bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900">
        <div className="max-w-4xl mx-auto">
          <div className="bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-800 rounded-2xl border border-cyan-500/30 shadow-2xl p-8 relative overflow-hidden">
            {/* Animated background */}
            <motion.div
              className="absolute inset-0 opacity-5"
              animate={{
                background: [
                  "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                  "radial-gradient(circle at 100% 100%, #3b82f6 0%, transparent 50%)",
                  "radial-gradient(circle at 0% 0%, #06b6d4 0%, transparent 50%)",
                ],
              }}
              transition={{ duration: 10, repeat: Infinity }}
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-3xl font-bold text-white flex items-center">
                  <IconTarget size={32} className="mr-3 text-cyan-400" />
                  Quiz Information
                </h3>
                <motion.div
                  className="px-4 py-2 bg-cyan-500/20 border border-cyan-500/30 rounded-lg"
                  animate={{
                    boxShadow: [
                      "0 0 0 0 rgba(6, 182, 212, 0.4)",
                      "0 0 0 10px rgba(6, 182, 212, 0)",
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <span className="text-cyan-400 font-bold">Ready to Start!</span>
                </motion.div>
              </div>

              {/* Info Grid with enhanced design */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-4"
                >
                  <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconTarget size={16} className="mr-2" />
                      Quiz Type
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {quizInfo.quizTool.name}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconSparkles size={16} className="mr-2" />
                      Topic
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {quizInfo.topic}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconTrophy size={16} className="mr-2" />
                      Difficulty Level
                    </p>
                    <span
                      className={`inline-block px-4 py-2 rounded-full text-base font-bold ${
                        quizInfo.difficulty === "Easy"
                          ? "bg-green-500/20 text-green-400 border border-green-500/50"
                          : quizInfo.difficulty === "Medium"
                          ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/50"
                          : "bg-red-500/20 text-red-400 border border-red-500/50"
                      }`}
                    >
                      {quizInfo.difficulty}
                    </span>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-4"
                >
                  <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconFlag size={16} className="mr-2" />
                      Category
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {quizInfo.quizTool.category}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconQuestionMark size={16} className="mr-2" />
                      Number of Questions
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {questionCount}
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-cyan-500/10 to-teal-500/10 border border-cyan-500/30 rounded-xl p-5">
                    <p className="text-gray-400 text-sm mb-2 flex items-center">
                      <IconClock size={16} className="mr-2" />
                      Time Limit
                    </p>
                    <p className="text-white font-semibold text-lg">
                      {timeLimit} minutes
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* Instructions Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-neutral-800/50 rounded-xl p-6 mb-8 border border-neutral-700"
              >
                <h4 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <IconCheck size={22} className="mr-2 text-cyan-400" />
                  Instructions
                </h4>
                <ul className="space-y-3">
                  {[
                    "Each question has only one correct answer.",
                    "You can review and change your answers before submitting.",
                    "The quiz will automatically submit when the time runs out.",
                    "No negative marking for wrong answers.",
                  ].map((instruction, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + idx * 0.1 }}
                      className="flex items-start"
                    >
                      <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                        <IconCheck size={14} className="text-cyan-400" />
                      </div>
                      <span className="text-gray-300 leading-relaxed">
                        {instruction}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              {/* Start Button */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, type: "spring" }}
                className="flex justify-center"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onStartQuiz}
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-12 py-4 rounded-xl font-bold text-xl flex items-center shadow-2xl shadow-cyan-500/50"
                >
                  <IconSparkles className="mr-3" size={24} />
                  Start Quiz
                  <IconArrowRight className="ml-3" size={24} />
                </motion.button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QuizStartDialog;
