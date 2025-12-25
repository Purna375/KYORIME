// Add this component before the QuizStartDialog
import { IconArrowRight } from "@tabler/icons-react";
import { motion } from "framer-motion";
const QuizPreview = ({ quizInfo, onBack, onStartQuiz }) => {
  return (
    <motion.div
      className="fixed inset-0 bg-neutral-900 z-50 flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="flex items-center justify-between bg-gradient-to-r from-neutral-800 to-neutral-900 p-4 border-b border-cyan-500/30">
        <div className="flex items-center">
          <button
            onClick={onBack}
            className="mr-4 text-gray-400 hover:text-white transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
          </button>
          <h2 className="text-xl font-bold text-white">{quizInfo.quizTool.name}</h2>
        </div>
      </div>

      <div className="flex-1 p-8 max-w-4xl mx-auto w-full flex flex-col">
        <div className="bg-gradient-to-br from-neutral-800 to-neutral-900 rounded-xl border border-neutral-700 shadow-lg p-8">
          <h3 className="text-2xl font-bold text-white mb-6">Quiz Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-sm">Quiz Type</p>
                <p className="text-white font-medium">{quizInfo.quizTool.name}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">Topic</p>
                <p className="text-white font-medium">{quizInfo.topic}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">Difficulty Level</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium
                  ${quizInfo.difficulty === "Easy" 
                    ? "bg-green-500/20 text-green-400" 
                    : quizInfo.difficulty === "Medium"
                    ? "bg-yellow-500/20 text-yellow-400"
                    : "bg-red-500/20 text-red-400"
                  }`}>
                  {quizInfo.difficulty}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-gray-400 text-sm">Category</p>
                <p className="text-white font-medium">{quizInfo.quizTool.category}</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">Number of Questions</p>
                <p className="text-white font-medium">10</p>
              </div>
              
              <div>
                <p className="text-gray-400 text-sm">Time Limit</p>
                <p className="text-white font-medium">20 minutes</p>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-neutral-700 pt-6">
            <h4 className="text-lg font-semibold text-white mb-3">Instructions</h4>
            <ul className="space-y-2 text-gray-300">
              <li className="flex items-start">
                <span className="text-cyan-400 mr-2">•</span>
                <span>Each question has only one correct answer.</span>
              </li>
              <li className="flex items-start">
                <span className="text-cyan-400 mr-2">•</span>
                <span>You can review and change your answers before submitting.</span>
              </li>
              <li className="flex items-start">
                <span className="text-cyan-400 mr-2">•</span>
                <span>The quiz will automatically submit when the time runs out.</span>
              </li>
              <li className="flex items-start">
                <span className="text-cyan-400 mr-2">•</span>
                <span>No negative marking for wrong answers.</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 flex justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onStartQuiz}
              className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-3 rounded-lg font-medium text-lg flex items-center"
            >
              Start Quiz
              <IconArrowRight className="ml-2" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QuizPreview;
