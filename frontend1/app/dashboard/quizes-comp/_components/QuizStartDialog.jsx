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
import { useRouter } from "next/navigation";
import { toast } from 'react-toastify';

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
  const [isLoading, setIsLoading] = useState(false);
  const [quizId, setQuizId] = useState(null);
  const { quizApi, realQuizApi } = useApi();
  const { user } = useAuth();
  const router = useRouter();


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

      // We don't need to fetch questions here anymore, the quiz page will do it.
      // But we DO need to ensure the quiz page knows what to fetch.
      // The API `generate` creates the quiz on the backend.
      // The page `quiz/[id]` calls `realQuizApi.getQuestions(id)`.
      // So we just need to navigate there.

      // Store quiz info in localStorage for resume functionality (optional but good for metadata)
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

      // Navigate immediately
      router.push(`/dashboard/quizes-comp/quiz/${generatedQuizId}`);

    } catch (error) {
      console.error("Failed to create quiz:", error);

      // Fallback to mock generation if backend fails
      console.log("Falling back to mock quiz generation");

      try {
        const questionCount = numQuestions ? Math.min(parseInt(numQuestions), 30) : 10;
        const mockQuestions = generateMockQuestions(topic, difficulty, questionCount);

        // Use a timestamp as mock ID
        const mockQuizId = `mock_quiz_${Date.now()}`;
        setQuizId(mockQuizId);

        // Add ID to mock questions
        const formattedMockQuestions = mockQuestions.map(q => ({
          ...q,
          correctAnswer: null, // Hide correct answer
          _realAnswer: q.correctAnswer // Keep real answer for verification if needed
        }));

        // Store data for the page to pick up
        const resumeData = {
          quizId: mockQuizId,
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
        // Save detailed mock questions to localStorage
        localStorage.setItem(`mock_quiz_data_${mockQuizId}`, JSON.stringify(mockQuestions));

        // Navigate to quiz page
        router.push(`/dashboard/quizes-comp/quiz/${mockQuizId}`);

      } catch (mockError) {
        console.error("Mock generation failed:", mockError);
        toast.error("Failed to generate quiz. Please try again.");
      }

    } finally {
      setIsLoading(false);
    }
  };

  // handleStartQuiz is no longer needed in this component as we push directly
  // handleBack is no longer needed either

  const quizInfo = {
    quizTool,
    topic,
    difficulty,
    numberOfQuestions: numQuestions ? parseInt(numQuestions) : 30,
  };

  return (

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
                  placeholder={`E.g., ${quizTool.name === "Aptitude & Reasoning Practice"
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
                      className={`py-3 px-4 rounded-lg font-medium transition-all ${difficulty === level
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
            className={`w-full py-4 rounded-lg font-medium flex items-center justify-center text-lg ${!topic.trim() || isLoading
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
  );
};

// Removed QuizPreview component definition as it has been moved to its own file


export default QuizStartDialog;
