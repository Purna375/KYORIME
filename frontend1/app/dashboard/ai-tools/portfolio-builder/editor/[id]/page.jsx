"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useParams } from "next/navigation";
import {
  IconDownload,
  IconWorld,
  IconSend,
  IconSparkles,
  IconCode,
  IconEye,
  IconChevronLeft,
  IconChevronRight,
  IconSettings,
  IconRefresh,
  IconCopy,
  IconCheck,
} from "@tabler/icons-react";
import Editor from "@monaco-editor/react";

export default function PortfolioEditor() {
  const router = useRouter();
  const params = useParams();
  const iframeRef = useRef(null);

  // Editor state
  const [activeTab, setActiveTab] = useState("html");
  const [code, setCode] = useState({
    html: `<header>
    <h1>Welcome to My Portfolio</h1>
    <p>Building amazing things with code</p>
</header>
<main>
    <section class="about">
        <h2>About Me</h2>
        <p>Your bio will appear here...</p>
    </section>
</main>`,
    css: `* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Arial', sans-serif;
    line-height: 1.6;
    color: #333;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

header {
    text-align: center;
    padding: 4rem 2rem;
    color: white;
}

header h1 {
    font-size: 3rem;
    margin-bottom: 1rem;
}

main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem;
    background: white;
    border-radius: 1rem;
}

.about {
    padding: 2rem;
}

.about h2 {
    color: #667eea;
    margin-bottom: 1rem;
}`,
    js: `// Portfolio interactions
console.log('Portfolio loaded successfully!');

// Add smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});`,
  });

  // AI Chat state
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      content: "Hi! I'm your AI portfolio assistant. I can help you customize your portfolio. What would you like to change?",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isAIThinking, setIsAIThinking] = useState(false);
  const chatEndRef = useRef(null);

  // UI state
  const [isChatCollapsed, setIsChatCollapsed] = useState(false);
  const [isPreviewCollapsed, setIsPreviewCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  // Load portfolio data from localStorage
  useEffect(() => {
    if (params.id) {
      const portfolioData = localStorage.getItem(`portfolio_${params.id}`);
      if (portfolioData) {
        try {
          const portfolio = JSON.parse(portfolioData);
          if (portfolio.code) {
            setCode({
              html: portfolio.code.html || code.html,
              css: portfolio.code.css || code.css,
              js: portfolio.code.js || code.js,
            });
          }
        } catch (error) {
          console.error('Error loading portfolio data:', error);
        }
      }
    }
  }, [params.id]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Update preview when code changes
  useEffect(() => {
    const timer = setTimeout(() => {
      updatePreview();
    }, 300);
    return () => clearTimeout(timer);
  }, [code]);

  // Initial preview load
  useEffect(() => {
    const timer = setTimeout(() => {
      updatePreview();
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const updatePreview = () => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      const iframe = iframeRef.current;
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      
      if (doc) {
        const fullCode = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <style>${code.css}</style>
</head>
<body>
  ${code.html.replace(/<html[^>]*>|<\/html>|<head[^>]*>|<\/head>|<body[^>]*>|<\/body>|<!DOCTYPE html>/gi, '')}
  <script>${code.js}<\/script>
</body>
</html>
        `;
        try {
          doc.open();
          doc.write(fullCode);
          doc.close();
        } catch (error) {
          console.error("Error updating preview:", error);
        }
      }
    }
  };

  const handleCodeChange = (value) => {
    setCode((prev) => ({ ...prev, [activeTab]: value }));
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = chatInput;
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsAIThinking(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(userMessage);
      setChatMessages((prev) => [...prev, { role: "assistant", content: aiResponse }]);
      setIsAIThinking(false);
    }, 1500);
  };

  const generateAIResponse = (message) => {
    const lower = message.toLowerCase();
    
    if (lower.includes("color") || lower.includes("theme")) {
      return "I can help you change the color scheme! Try updating the CSS gradient in the body selector. For example, you could use: `background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);` for a pink gradient.";
    } else if (lower.includes("section") || lower.includes("add")) {
      return "To add a new section, you can add HTML like:\n```html\n<section class=\"projects\">\n    <h2>My Projects</h2>\n    <p>Your projects here...</p>\n</section>\n```\nThen style it in the CSS tab!";
    } else if (lower.includes("font") || lower.includes("text")) {
      return "You can change fonts in the CSS! Try adding: `@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap');` at the top of your CSS, then use `font-family: 'Poppins', sans-serif;` in your body selector.";
    } else if (lower.includes("animation") || lower.includes("animate")) {
      return "Let's add some animations! In your CSS, try:\n```css\n@keyframes fadeIn {\n    from { opacity: 0; transform: translateY(20px); }\n    to { opacity: 1; transform: translateY(0); }\n}\n\nheader {\n    animation: fadeIn 1s ease-out;\n}\n```";
    } else {
      return "I can help you with:\n• Changing colors and themes\n• Adding new sections\n• Updating fonts and typography\n• Adding animations\n• Improving layout and spacing\n\nWhat specific changes would you like to make?";
    }
  };

  const handleDownload = () => {
    // Create a ZIP file with all code files
    const zip = {
      "index.html": code.html,
      "style.css": code.css,
      "script.js": code.js,
    };

    // For demo purposes, download individual files
    Object.entries(zip).forEach(([filename, content]) => {
      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  const handlePublish = () => {
    // In a real app, this would deploy to a hosting service
    alert("Publishing feature coming soon! Your portfolio will be deployed to a custom URL.");
  };

  const handleCopyCode = () => {
    const fullCode = `${code.html}\n\n/* CSS */\n${code.css}\n\n/* JavaScript */\n${code.js}`;
    navigator.clipboard.writeText(fullCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefreshPreview = () => {
    setPreviewKey((prev) => prev + 1);
    updatePreview();
  };

  return (
    <div className="h-screen bg-neutral-900 flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="bg-neutral-800 border-b border-neutral-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/dashboard/ai-tools/portfolio-builder")}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <IconChevronLeft size={24} />
          </button>
          <div>
            <h1 className="text-lg font-bold text-white">Portfolio Editor</h1>
            <p className="text-sm text-gray-400">ID: {params.id}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <motion.button
            onClick={handleCopyCode}
            className="px-4 py-2 bg-neutral-700 text-gray-300 rounded-lg hover:bg-neutral-600 transition-colors flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
            {copied ? "Copied!" : "Copy Code"}
          </motion.button>

          <motion.button
            onClick={handleDownload}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <IconDownload size={18} />
            Download ZIP
          </motion.button>

          <motion.button
            onClick={handlePublish}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-colors flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <IconWorld size={18} />
            Publish
          </motion.button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: AI Chat Panel */}
        <motion.div
          className={`bg-neutral-800 border-r border-neutral-700 flex flex-col transition-all duration-300 ${
            isChatCollapsed ? "w-0" : "w-80"
          }`}
          animate={{ width: isChatCollapsed ? 0 : 320 }}
        >
          {!isChatCollapsed && (
            <>
              <div className="p-4 border-b border-neutral-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconSparkles className="text-purple-400" size={20} />
                  <h2 className="font-semibold text-white">AI Assistant</h2>
                </div>
                <button
                  onClick={() => setIsChatCollapsed(true)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <IconChevronLeft size={20} />
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg p-3 ${
                        message.role === "user"
                          ? "bg-purple-600 text-white"
                          : "bg-neutral-700 text-gray-200"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}

                {isAIThinking && (
                  <div className="flex justify-start">
                    <div className="bg-neutral-700 rounded-lg p-3">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-neutral-700">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    placeholder="Ask AI for help..."
                    className="flex-1 px-4 py-2 bg-neutral-700 border border-neutral-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <motion.button
                    onClick={handleSendMessage}
                    disabled={!chatInput.trim() || isAIThinking}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <IconSend size={20} />
                  </motion.button>
                </div>
              </div>
            </>
          )}
        </motion.div>

        {/* Chat Collapse Toggle */}
        {isChatCollapsed && (
          <button
            onClick={() => setIsChatCollapsed(false)}
            className="bg-neutral-800 border-r border-neutral-700 px-2 py-4 text-gray-400 hover:text-white hover:bg-neutral-700 transition-colors"
          >
            <IconChevronRight size={20} />
          </button>
        )}

        {/* Center: Monaco Code Editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Editor Tabs */}
          <div className="bg-neutral-800 border-b border-neutral-700 flex items-center gap-1 px-4">
            {["html", "css", "js"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === tab
                    ? "text-purple-400 border-b-2 border-purple-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Monaco Editor */}
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={activeTab === "js" ? "javascript" : activeTab}
              value={code[activeTab]}
              onChange={handleCodeChange}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                wordWrap: "on",
                automaticLayout: true,
              }}
            />
          </div>
        </div>

        {/* Right: Live Preview */}
        <motion.div
          className={`bg-neutral-800 border-l border-neutral-700 flex flex-col transition-all duration-300 ${
            isPreviewCollapsed ? "w-0" : "w-1/2"
          }`}
          animate={{ width: isPreviewCollapsed ? 0 : "50%" }}
        >
          {!isPreviewCollapsed && (
            <>
              <div className="p-4 border-b border-neutral-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconEye className="text-pink-400" size={20} />
                  <h2 className="font-semibold text-white">Live Preview</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRefreshPreview}
                    className="text-gray-400 hover:text-white transition-colors"
                    title="Refresh Preview"
                  >
                    <IconRefresh size={20} />
                  </button>
                  <button
                    onClick={() => setIsPreviewCollapsed(true)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <IconChevronRight size={20} />
                  </button>
                </div>
              </div>

              {/* Preview Frame */}
              <div className="flex-1 bg-white overflow-hidden">
                <iframe
                  key={previewKey}
                  ref={iframeRef}
                  onLoad={updatePreview}
                  className="w-full h-full border-0"
                  title="Portfolio Preview"
                  sandbox="allow-scripts allow-same-origin"
                />
              </div>
            </>
          )}
        </motion.div>

        {/* Preview Collapse Toggle */}
        {isPreviewCollapsed && (
          <button
            onClick={() => setIsPreviewCollapsed(false)}
            className="bg-neutral-800 border-l border-neutral-700 px-2 py-4 text-gray-400 hover:text-white hover:bg-neutral-700 transition-colors"
          >
            <IconChevronLeft size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
