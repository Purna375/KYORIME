"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconMicrophone,
  IconMicrophoneOff,
  IconMessage,
  IconX,
  IconVideo,
  IconVideoOff,
  IconSettings,
  IconPhone,
  IconRobot,
  IconUser,
  IconSend,
  IconAlertCircle,
} from "@tabler/icons-react";
import InterviewSettings from "./InterviewSettings";
import AlertDialog from "@/components/ui/AlertDialog";

const InterviewInterface = ({ interviewData, onComplete, onClose }) => {
  // Camera and audio states
  const [stream, setStream] = useState(null);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false });

  // Interview states
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [interviewStartTime, setInterviewStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [recordedChunks, setRecordedChunks] = useState([]);

  // Refs
  const videoRef = useRef(null);
  const chatEndRef = useRef(null);

  // Mock interview questions
  const questions = [
    "Tell me about yourself and your background.",
    `Why are you interested in the ${interviewData.role} position?`,
    "What are your key strengths and how do they apply to this role?",
    "Describe a challenging project you worked on recently.",
    "Where do you see yourself in 5 years?",
  ];

  // Initialize camera and audio on mount
  useEffect(() => {
    let mounted = true;

    const initMedia = async () => {
      try {
        // First, request media permissions
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            sampleRate: 44100,
          },
        });

        if (mounted) {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }

          // Initialize MediaRecorder
          const recorder = new MediaRecorder(mediaStream, {
            mimeType: "video/webm;codecs=vp9",
          });

          recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              setRecordedChunks((prev) => [...prev, event.data]);
            }
          };

          setMediaRecorder(recorder);

          // AFTER permissions are granted, request fullscreen
          // Small delay to ensure media is fully initialized
          setTimeout(() => {
            if (document.documentElement.requestFullscreen) {
              document.documentElement.requestFullscreen().catch((err) => {
                console.log("Fullscreen request failed:", err);
              });
            }
          }, 500);
        }
      } catch (error) {
        console.error("Error accessing media devices:", error);
        setAlertConfig({
          isOpen: true,
          title: "Permission Error",
          message: "Unable to access camera/microphone. Please grant permissions and try again.",
          type: "error",
          onClose: onClose
        });
      }
    };

    initMedia();

    // Prevent body scroll
    document.body.style.overflow = "hidden";

    // Start interview timer
    setInterviewStartTime(Date.now());

    return () => {
      mounted = false;
      // Cleanup media stream
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      // Exit fullscreen
      if (document.fullscreenElement) {
        document.exitFullscreen().catch((err) => {
          console.log("Exit fullscreen failed:", err);
        });
      }
      // Restore body scroll
      document.body.style.overflow = "";
    };
  }, []);

  // Update elapsed time
  useEffect(() => {
    if (interviewStartTime) {
      const interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - interviewStartTime) / 1000));
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [interviewStartTime]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Simulate AI speaking the first question
  useEffect(() => {
    if (questions.length > 0) {
      setIsAISpeaking(true);
      setTimeout(() => {
        setIsAISpeaking(false);
      }, 3000);
    }
  }, [currentQuestion]);

  // Toggle microphone
  const toggleMic = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);

        // Start/stop recording
        if (audioTrack.enabled && mediaRecorder && mediaRecorder.state === "inactive") {
          mediaRecorder.start(100);
          setIsRecording(true);
        } else if (!audioTrack.enabled && mediaRecorder && mediaRecorder.state === "recording") {
          mediaRecorder.stop();
          setIsRecording(false);
        }
      }
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
      }
    }
  };

  // Send chat message
  const sendChatMessage = () => {
    if (chatInput.trim()) {
      setChatMessages((prev) => [
        ...prev,
        { type: "user", text: chatInput, timestamp: Date.now() },
      ]);
      setChatInput("");

      // Simulate AI response
      setTimeout(() => {
        setChatMessages((prev) => [
          ...prev,
          {
            type: "ai",
            text: "I understand. Let's continue with the interview.",
            timestamp: Date.now(),
          },
        ]);
      }, 1000);
    }
  };

  // End interview
  const handleEndInterview = () => {
    setShowEndConfirm(true);
  };

  const confirmEndInterview = () => {
    // Stop recording
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
    }

    // Stop all tracks
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    // Pass results to parent
    onComplete({
      duration: elapsedTime,
      questionsAnswered: currentQuestion + 1,
      totalQuestions: questions.length,
      recordedChunks,
    });
  };

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Main Interview Container */}
      <div className="h-full flex flex-col">
        {/* Top Bar */}
        <div className="bg-gradient-to-r from-neutral-900 to-neutral-950 px-6 py-4 flex items-center justify-between border-b border-cyan-500/20">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-neutral-600'}`} />
              <span className="text-white font-medium">
                {isRecording ? "Recording" : "Standby"}
              </span>
            </div>
            <div className="h-6 w-px bg-neutral-700" />
            <span className="text-cyan-400 font-mono">{formatTime(elapsedTime)}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-neutral-400 text-sm">
              Question {currentQuestion + 1} of {questions.length}
            </span>
          </div>
        </div>

        {/* Video Panels */}
        <div className="flex-1 grid grid-cols-2 gap-4 p-4 overflow-hidden">
          {/* AI Bot Panel */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative bg-gradient-to-br from-cyan-900/20 to-blue-900/20 rounded-2xl overflow-hidden border border-cyan-500/30"
          >
            {/* AI Avatar */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                animate={{
                  scale: isAISpeaking ? [1, 1.1, 1] : 1,
                  opacity: isAISpeaking ? [0.8, 1, 0.8] : 0.9,
                }}
                transition={{
                  duration: 2,
                  repeat: isAISpeaking ? Infinity : 0,
                }}
                className="w-64 h-64 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center"
              >
                <IconRobot size={120} className="text-white" />
              </motion.div>
            </div>

            {/* AI Label */}
            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2">
              <IconRobot className="text-cyan-400" size={20} />
              <span className="text-white font-medium">AI Interviewer</span>
            </div>

            {/* Current Question Display */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-6">
              <div className="bg-black/50 backdrop-blur-sm rounded-xl p-4 border border-cyan-500/30">
                <p className="text-white text-lg leading-relaxed">
                  {questions[currentQuestion]}
                </p>
              </div>
            </div>

            {/* Speaking Indicator */}
            {isAISpeaking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute top-20 right-4 bg-cyan-500/20 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2 border border-cyan-500/30"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-2 h-2 bg-cyan-400 rounded-full"
                />
                <span className="text-cyan-400 text-sm font-medium">Speaking...</span>
              </motion.div>
            )}
          </motion.div>

          {/* User Camera Panel */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative bg-neutral-900 rounded-2xl overflow-hidden border border-cyan-500/30"
          >
            {/* Video Feed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${!isVideoOn ? "hidden" : ""}`}
            />

            {/* Video Off State */}
            {!isVideoOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-neutral-800">
                <div className="text-center">
                  <IconVideoOff className="text-neutral-600 mx-auto mb-4" size={64} />
                  <p className="text-neutral-400">Camera is off</p>
                </div>
              </div>
            )}

            {/* User Label */}
            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2">
              <IconUser className="text-cyan-400" size={20} />
              <span className="text-white font-medium">You</span>
            </div>

            {/* Mic Status */}
            <div className="absolute top-4 right-4">
              {isMicOn ? (
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="bg-green-500/20 backdrop-blur-sm px-3 py-2 rounded-full flex items-center gap-2 border border-green-500/30"
                >
                  <IconMicrophone className="text-green-400" size={20} />
                  <span className="text-green-400 text-sm font-medium">Listening</span>
                </motion.div>
              ) : (
                <div className="bg-red-500/20 backdrop-blur-sm px-3 py-2 rounded-full flex items-center gap-2 border border-red-500/30">
                  <IconMicrophoneOff className="text-red-400" size={20} />
                  <span className="text-red-400 text-sm font-medium">Muted</span>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Bottom Control Bar */}
        <div className="bg-gradient-to-r from-neutral-900 to-neutral-950 px-6 py-6 flex items-center justify-center gap-4 border-t border-cyan-500/20">
          {/* Mic Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleMic}
            className={`p-4 rounded-full transition-all ${isMicOn
              ? "bg-cyan-600 hover:bg-cyan-500"
              : "bg-red-600 hover:bg-red-500"
              }`}
          >
            {isMicOn ? (
              <IconMicrophone className="text-white" size={24} />
            ) : (
              <IconMicrophoneOff className="text-white" size={24} />
            )}
          </motion.button>

          {/* Video Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleVideo}
            className={`p-4 rounded-full transition-all ${isVideoOn
              ? "bg-cyan-600 hover:bg-cyan-500"
              : "bg-neutral-700 hover:bg-neutral-600"
              }`}
          >
            {isVideoOn ? (
              <IconVideo className="text-white" size={24} />
            ) : (
              <IconVideoOff className="text-white" size={24} />
            )}
          </motion.button>

          {/* Settings */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSettings(!showSettings)}
            className="p-4 rounded-full bg-neutral-700 hover:bg-neutral-600 transition-all"
          >
            <IconSettings className="text-white" size={24} />
          </motion.button>

          {/* Chat Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="p-4 rounded-full bg-cyan-600 hover:bg-cyan-500 transition-all relative"
          >
            <IconMessage className="text-white" size={24} />
            {chatMessages.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                {chatMessages.length}
              </span>
            )}
          </motion.button>

          {/* End Interview */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleEndInterview}
            className="p-4 rounded-full bg-red-600 hover:bg-red-500 transition-all"
          >
            <IconPhone className="text-white rotate-[135deg]" size={24} />
          </motion.button>
        </div>
      </div>

      {/* Chat Sidebar */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed right-0 top-0 bottom-0 w-96 bg-neutral-900 border-l border-cyan-500/20 flex flex-col"
          >
            {/* Chat Header */}
            <div className="bg-neutral-800 px-4 py-4 flex items-center justify-between border-b border-cyan-500/20">
              <h3 className="text-white font-semibold">Chat with AI</h3>
              <button
                onClick={() => setIsChatOpen(false)}
                className="p-1 hover:bg-neutral-700 rounded"
              >
                <IconX className="text-white" size={20} />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2 rounded-2xl ${msg.type === "user"
                      ? "bg-cyan-600 text-white"
                      : "bg-neutral-800 text-white"
                      }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-cyan-500/20">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendChatMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={sendChatMessage}
                  className="p-2 bg-cyan-600 hover:bg-cyan-500 rounded-xl"
                >
                  <IconSend className="text-white" size={20} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* End Interview Confirmation */}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-neutral-900 rounded-2xl p-8 max-w-md border border-red-500/20"
            >
              <div className="flex items-center justify-center mb-4">
                <div className="p-4 bg-red-500/20 rounded-full">
                  <IconAlertCircle className="text-red-400" size={48} />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white text-center mb-2">
                End Interview?
              </h3>
              <p className="text-neutral-400 text-center mb-6">
                Are you sure you want to end the interview? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowEndConfirm(false)}
                  className="flex-1 px-6 py-3 bg-neutral-700 hover:bg-neutral-600 text-white rounded-xl font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmEndInterview}
                  className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium transition-all"
                >
                  End Interview
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <InterviewSettings
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        stream={stream}
      />

      <AlertDialog
        {...alertConfig}
        onClose={() => {
          setAlertConfig(prev => ({ ...prev, isOpen: false }));
          if (alertConfig.onClose) alertConfig.onClose();
        }}
      />
    </div>
  );
};

export default InterviewInterface;
