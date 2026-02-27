"use client";
import { useState } from "react";

import { Upload, FileText, Briefcase, CheckCircle, AlertCircle } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState("upload");
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleJobDescriptionChange = (e) => {
    setJobDescription(e.target.value);
  };

  const analyzeResume = async () => {
    if (!file) {
      setError("Please upload a resume file");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please provide a job description");
      return;
    }

    setError(null);
    setIsAnalyzing(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jobDescription', jobDescription);

      // Call backend API (don't set Content-Type for FormData - browser handles it)
      const response = await apiClient.post('/ats/analyze', formData);

      console.log('Backend response:', response);

      // Extract data from response (backend wraps it in { success: true, data: {...} })
      const data = response.data || response;

      // Transform backend response to match frontend expectations
      const transformedResults = {
        score: data.overallScore,
        keywordMatch: data.breakdown.keywordMatch,
        formatScore: data.breakdown.formatting,
        contentScore: data.breakdown.completeness,
        strengths: data.matchedKeywords.slice(0, 5).map(kw => `Contains relevant keyword: "${kw}"`),
        weaknesses: data.missingKeywords.slice(0, 5).map(kw => `Missing important keyword: "${kw}"`),
        suggestions: data.suggestions.map(s => s.description),
        sections: data.sections,
        stats: data.stats
      };

      setResults(transformedResults);
      setIsAnalyzing(false);
      setActiveTab("results");
    } catch (err) {
      console.error('ATS Analysis Error:', err);
      console.error('Error details:', err.message);
      setError(err.message || "Analysis failed. Please try again.");
      setIsAnalyzing(false);
    }
  };

  const resetAnalysis = () => {
    setFile(null);
    setJobDescription("");
    setResults(null);
    setActiveTab("upload");
    setError(null);
  };

  return (
    <div className="bg-neutral-900 min-h-screen p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-neutral-800 flex items-center text-white p-6 rounded-xl shadow-lg">
          <motion.div
            className="mr-4 p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-lg"
            animate={{
              rotate: [0, 10, -10, 0],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              repeatType: "loop",
              ease: "easeInOut",
            }}
          >
            <img src="/logo.png" alt="Kyorime Logo" className="w-10 h-10 object-contain" />
          </motion.div>
          <div className="flex flex-col ml-4">
            <h1 className="text-3xl font-bold mb-2">Kyorime AI Resume Screener</h1>
            <p className="text-gray-300">
              Analyze and improve your resume with Gemini AI-powered insights tailored to job descriptions.
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/30 border border-red-500 text-white p-4 rounded-lg flex items-start">
            <AlertCircle className="text-red-400 mr-2 mt-0.5 flex-shrink-0" size={18} />
            <p>{error}</p>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-neutral-700">
          <button
            className={`py-3 px-6 font-medium ${activeTab === "upload" ? "text-cyan-400 border-b-2 border-cyan-400" : "text-gray-400"}`}
            onClick={() => setActiveTab("upload")}
          >
            Upload Resume
          </button>
          <button
            className={`py-3 px-6 font-medium ${activeTab === "results" ? "text-cyan-400 border-b-2 border-cyan-400" : "text-gray-400"}`}
            onClick={() => results && setActiveTab("results")}
            disabled={!results}
          >
            Analysis Results
          </button>
        </div>

        {/* Upload Section */}
        {activeTab === "upload" && (
          <div className="bg-neutral-800 p-6 rounded-lg shadow-lg space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-white mb-3 flex items-center">
                <FileText className="mr-2" size={20} /> Upload Your Resume
              </h2>
              <div className="border-2 border-dashed border-neutral-600 rounded-lg p-8 text-center">
                {!file ? (
                  <div className="space-y-4">
                    <Upload className="mx-auto text-cyan-400" size={40} />
                    <p className="text-gray-300">
                      Drag and drop your resume file here, or click to browse
                    </p>
                    <p className="text-gray-400 text-sm">
                      Accepts PDF, DOC, and DOCX files (Max 5MB)
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      className="hidden"
                      id="resume-upload"
                      onChange={handleFileChange}
                    />
                    <label
                      htmlFor="resume-upload"
                      className="inline-block bg-cyan-400 text-black font-medium py-2 px-4 rounded-md cursor-pointer hover:bg-cyan-300 transition-colors"
                    >
                      Select File
                    </label>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <FileText className="mx-auto text-cyan-400" size={32} />
                    <p className="text-white font-medium">{file.name}</p>
                    <p className="text-gray-400 text-sm">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    <p className="text-gray-500 text-xs mt-2">
                      File will be processed on the server
                    </p>
                    <button
                      className="text-red-400 hover:text-red-300 transition-colors mt-3"
                      onClick={() => {
                        setFile(null);
                      }}
                    >
                      Remove file
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-white mb-3 flex items-center">
                <Briefcase className="mr-2" size={20} /> Job Description
              </h2>
              <textarea
                className="bg-neutral-700 text-white p-4 rounded-md w-full h-48 focus:outline-none focus:ring-2 focus:ring-cyan-400 resize-none"
                placeholder="Paste the job description here to get tailored recommendations..."
                value={jobDescription}
                onChange={handleJobDescriptionChange}
              ></textarea>
            </div>

            <button
              className={`w-full py-3 rounded-md font-medium flex items-center justify-center ${isAnalyzing
                ? "bg-neutral-700 text-gray-300 cursor-not-allowed"
                : "bg-cyan-400 text-black hover:bg-cyan-300 transition-colors"
                }`}
              onClick={analyzeResume}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-pulse h-5 w-5 mr-3 overflow-hidden">
                    <img src="/logo.png" alt="." className="w-full h-full object-contain" />
                  </div>
                  Analyzing Resume...
                </>
              ) : (
                "Analyze Resume"
              )}
            </button>
          </div>
        )}

        {/* Results Section */}
        {activeTab === "results" && results && (
          <div className="bg-neutral-800 p-6 rounded-lg shadow-lg space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-white">Analysis Results</h2>
              <button
                className="text-cyan-400 hover:text-cyan-300 transition-colors"
                onClick={resetAnalysis}
              >
                Start New Analysis
              </button>
            </div>

            {/* Score Overview */}
            <div className="bg-neutral-700 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-medium text-white">Overall Resume Score</h3>
                <div className="text-2xl font-bold" style={{ color: getScoreColor(results.score) }}>
                  {results.score}/100
                </div>
              </div>
              <div className="w-full bg-neutral-600 rounded-full h-4">
                <div
                  className="h-4 rounded-full"
                  style={{
                    width: `${results.score}%`,
                    backgroundColor: getScoreColor(results.score)
                  }}
                ></div>
              </div>
            </div>

            {/* Detailed Scores */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ScoreCard title="Keyword Match" score={results.keywordMatch} />
              <ScoreCard title="Format Quality" score={results.formatScore} />
              <ScoreCard title="Content Quality" score={results.contentScore} />
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="text-lg font-medium text-white flex items-center">
                  <CheckCircle className="mr-2 text-green-400" size={20} />
                  Resume Strengths
                </h3>
                <ul className="space-y-2">
                  {results.strengths.map((strength, index) => (
                    <li key={index} className="bg-neutral-700 p-3 rounded flex">
                      <span className="text-green-400 mr-2">+</span>
                      <span className="text-gray-200">{strength}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-medium text-white flex items-center">
                  <AlertCircle className="mr-2 text-orange-400" size={20} />
                  Areas to Improve
                </h3>
                <ul className="space-y-2">
                  {results.weaknesses.map((weakness, index) => (
                    <li key={index} className="bg-neutral-700 p-3 rounded flex">
                      <span className="text-orange-400 mr-2">!</span>
                      <span className="text-gray-200">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* AI Suggestions */}
            <div className="space-y-3">
              <h3 className="text-lg font-medium text-white">Expert Suggestions</h3>
              <ul className="space-y-2">
                {results.suggestions.map((suggestion, index) => (
                  <li key={index} className="bg-neutral-700 p-3 rounded flex items-start">
                    <span className="text-cyan-400 mr-2">{index + 1}.</span>
                    <span className="text-gray-200">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              className="w-full py-3 rounded-md font-medium bg-cyan-400 text-black hover:bg-cyan-300 transition-colors"
              onClick={() => setActiveTab("upload")}
            >
              Back to Upload
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-gray-500 text-sm p-4">
          © 2025 Kyorime AI. All rights reserved. This tool is designed to help you improve your resume.
        </div>
        {/* How it Works Section */}
        <div className="bg-neutral-800 p-6 rounded-lg mt-8">
          <h2 className="text-xl font-semibold text-white mb-4">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-neutral-700 p-4 rounded-lg">
              <div className="bg-cyan-400/20 rounded-full w-10 h-10 flex items-center justify-center mb-3">
                <FileText className="text-cyan-400" size={20} />
              </div>
              <h3 className="text-white font-medium mb-2">1. Upload Resume</h3>
              <p className="text-gray-300 text-sm">
                Upload your resume in PDF, DOC, DOCX, or TXT format. Our system will extract the text content.
              </p>
            </div>
            <div className="bg-neutral-700 p-4 rounded-lg">
              <div className="bg-cyan-400/20 rounded-full w-10 h-10 flex items-center justify-center mb-3">
                <Briefcase className="text-cyan-400" size={20} />
              </div>
              <h3 className="text-white font-medium mb-2">2. Add Job Description</h3>
              <p className="text-gray-300 text-sm">
                Paste the job description you're applying for. This helps tailor the analysis to the specific role.
              </p>
            </div>
            <div className="bg-neutral-700 p-4 rounded-lg">
              <div className="bg-cyan-400/20 rounded-full w-10 h-10 flex items-center justify-center mb-3">
                <CheckCircle className="text-cyan-400" size={20} />
              </div>
              <h3 className="text-white font-medium mb-2">3. Get Insights</h3>
              <p className="text-gray-300 text-sm">
                Our Gemini AI analyzes your resume against the job description and provides actionable recommendations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreCard({ title, score }) {
  return (
    <div className="bg-neutral-700 p-4 rounded-lg">
      <h4 className="text-gray-300 mb-2">{title}</h4>
      <div className="flex items-center">
        <div className="text-xl font-bold" style={{ color: getScoreColor(score) }}>
          {score}/100
        </div>
        <div className="ml-auto">
          {getRatingIcon(score)}
        </div>
      </div>
    </div>
  );
}

function getScoreColor(score) {
  if (score >= 80) return "#4ade80"; // green
  if (score >= 60) return "#facc15"; // yellow
  return "#f87171"; // red
}

function getRatingIcon(score) {
  if (score >= 80) {
    return <CheckCircle size={24} className="text-green-400" />;
  }
  if (score >= 60) {
    return <AlertCircle size={24} className="text-yellow-400" />;
  }
  return <AlertCircle size={24} className="text-red-400" />;
}

export default App;
