/**
 * Code Editor Component
 * 
 * In-browser code editor with syntax highlighting and submission
 */

"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  IconCode,
  IconPlayerPlay,
  IconLoader2,
  IconLanguage,
  IconFileCode,
} from "@tabler/icons-react";
import codingPracticeAPI from "@/lib/codingPracticeAPI";

const CodeEditor = ({ problem, onSubmissionComplete, initialCode, initialLanguage, readOnly }) => {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState(initialLanguage || "python");
  const [languages, setLanguages] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Sync language if initialLanguage changes (e.g. viewing result)
  useEffect(() => {
    if (initialLanguage) setLanguage(initialLanguage);
  }, [initialLanguage]);

  // Fetch supported languages
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const result = await codingPracticeAPI.getSupportedLanguages();
        if (result.success) {
          setLanguages(result.languages);
        }
      } catch (err) {
        console.error("Failed to fetch languages:", err);
      }
    };
    fetchLanguages();
  }, []);

  // Load starter code when language, problem, or initialCode changes
  useEffect(() => {
    // If explicit initial code is provided (e.g. from previous submission), use it
    if (initialCode) {
      setCode(initialCode);
      // Try to detect language from submission if possible? 
      // For now, we assume user selects correct language or we might want to pass 'initialLanguage' too.
      // But typically simplistic overwrite is fine.
      return;
    }

    const starterCodes = problem?.starter_code || problem?.starterCode;
    if (starterCodes && starterCodes[language]) {
      setCode(starterCodes[language]);
    } else {
      // Set default starter based on language
      const defaultStarters = {
        python: "# Write your solution here\n\ndef solve():\n    pass\n\nif __name__ == '__main__':\n    solve()",
        javascript: "// Write your solution here\n\nfunction solve() {\n    \n}\n\nsolve();",
        java: "import java.util.*;\n\npublic class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}",
        cpp: "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}",
        c: "#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}",
      };
      setCode(defaultStarters[language] || "// Write your solution here");
    }
  }, [language, problem?.problem_id, problem?.id, initialCode]);

  const handleSubmit = async () => {
    if (!code.trim()) {
      setError("Please write some code before submitting");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Resolve problem ID (handle both potential formats)
      const problemId = problem.problem_id || problem.id;

      if (!problemId) {
        throw new Error("Invalid problem ID");
      }

      console.log("Submitting code for problem:", problemId, "Language:", language);

      // Submit code
      const submitResult = await codingPracticeAPI.submitCode({
        problemId,
        code,
        language,
      });

      if (submitResult.success) {
        // Poll for results
        const finalResult = await codingPracticeAPI.pollSubmission(
          submitResult.submissionId,
          30,
          2000
        );

        onSubmissionComplete(finalResult);
      }
    } catch (err) {
      console.error("Submission error:", err);
      setError(
        err.response?.data?.error || "Failed to submit code. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      className="bg-gradient-to-br from-neutral-800/80 to-neutral-900/80 backdrop-blur-sm rounded-xl border border-neutral-700 shadow-2xl overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-neutral-800 to-neutral-900 p-4 border-b border-neutral-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <IconCode className="text-cyan-400" size={20} />
            </div>
            <h3 className="text-lg font-semibold text-white">Code Editor</h3>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center gap-2">
              <IconLanguage size={18} className="text-gray-400" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              >
                {languages.length > 0 ? (
                  languages.map((lang) => (
                    <option key={lang.name} value={lang.name}>
                      {lang.displayName}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="python">Python 3</option>
                    <option value="javascript">JavaScript</option>
                    <option value="java">Java</option>
                    <option value="cpp">C++</option>
                    <option value="c">C</option>
                  </>
                )}
              </select>
            </div>

            {/* Submit Button */}
            {!readOnly && (
              <motion.button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${isSubmitting
                  ? "bg-neutral-700 text-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:shadow-lg hover:scale-105"
                  }`}
                whileTap={{ scale: isSubmitting ? 1 : 0.95 }}
              >
                {isSubmitting ? (
                  <>
                    <IconLoader2 className="animate-spin" size={18} />
                    Running...
                  </>
                ) : (
                  <>
                    <IconPlayerPlay size={18} />
                    Run Code
                  </>
                )}
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Code Editor Area */}
      <div className="relative">
        <textarea
          value={code}
          onChange={(e) => !readOnly && setCode(e.target.value)}
          className={`w-full h-[500px] bg-neutral-900 text-gray-300 font-mono text-sm py-4 pr-4 pl-14 focus:outline-none resize-none custom-scrollbar ${readOnly ? 'cursor-default opacity-80' : ''}`}
          placeholder="Write your code here..."
          spellCheck="false"
          readOnly={readOnly}
        />

        {/* Line Numbers (Optional Enhancement) */}
        <div className="absolute top-0 left-0 bottom-0 w-12 bg-neutral-950/50 border-r border-neutral-700 flex flex-col text-gray-600 text-xs font-mono pt-4 select-none pointer-events-none">
          {code.split("\n").map((_, idx) => (
            <div key={idx} className="px-2 leading-6">
              {idx + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-neutral-900/50 border-t border-neutral-700 p-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4 text-gray-400">
            <span className="flex items-center gap-1">
              <IconFileCode size={16} />
              {language}
            </span>
            <span>{code.split("\n").length} lines</span>
            <span>{code.length} characters</span>
          </div>

          {error && (
            <span className="text-red-400 text-sm">{error}</span>
          )}

          {isSubmitting && (
            <span className="text-cyan-400 text-sm">
              Executing code against test cases...
            </span>
          )}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(23, 23, 23, 0.5);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(96, 165, 250, 0.3);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(96, 165, 250, 0.5);
        }
      `}</style>
    </motion.div>
  );
};

export default CodeEditor;
