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
  IconMaximize,
  IconMinimize,
  IconCheck,
} from "@tabler/icons-react";
import InterviewSettings from "./InterviewSettings";
import { getSocket, initializeSocket } from "@/lib/socket";
import AlertDialog from "@/components/ui/AlertDialog";
import { useAuth } from "@/contexts/AuthContext";

const InterviewInterface = ({ interviewData, onComplete, onClose }) => {
  const { backendToken } = useAuth();
  // Camera and audio states
  const [stream, setStream] = useState(null);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isInterviewCompleted, setIsInterviewCompleted] = useState(false);
  const [completedInterviewData, setCompletedInterviewData] = useState(null);
  const [alertConfig, setAlertConfig] = useState({ isOpen: false });

  // Interview states
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [currentQuestionText, setCurrentQuestionText] = useState("");
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [interviewStartTime, setInterviewStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");

  // WebSocket
  const socketRef = useRef(null);
  const audioContextRef = useRef(null);
  const audioQueueRef = useRef([]);
  const isPlayingRef = useRef(false);

  // Refs
  const videoRef = useRef(null);
  const chatEndRef = useRef(null);
  const audioChunksRef = useRef([]);
  const fullAudioChunksRef = useRef([]); // Store full recording locally
  const utteranceRef = useRef(null);

  const interviewDataRef = useRef(interviewData);

  // Update ref when interviewData changes
  useEffect(() => {
    interviewDataRef.current = interviewData;
  }, [interviewData]);

  // Initialize WebSocket
  useEffect(() => {
    try {
      let socket;
      try {
        socket = getSocket();
      } catch (socketError) {
        if (!backendToken) {
          throw socketError;
        }
        socket = initializeSocket(backendToken);
      }

      socketRef.current = socket;

      // Log connection status
      const handleConnect = () => {
        console.log('WebSocket connected:', socket.id);
        // Re-join the interview session if we have an ID (handles reconnections)
        if (interviewDataRef.current?.id) {
          console.log('Restoring interview session:', interviewDataRef.current.id);
          socket.emit('interview:start', {
            interviewId: interviewDataRef.current.id
          });
        }
      };

      socket.on('connect', handleConnect);

      socket.on('disconnect', (reason) => {
        console.log('WebSocket disconnected:', reason);
      });

      socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        setAlertConfig({
          isOpen: true,
          title: "Connection Error",
          message: "Failed to connect to server. Please check if the backend is running.",
          type: "error"
        });
      });

      // Listen for interview ready (first question)
      socket.on('interview:ready', (data) => {
        console.log('Interview ready:', data);
        setCurrentQuestionText(data.question.text);
        setCurrentQuestion(0);

        // Use browser TTS to speak the question
        speakText(data.question.text);
      });

      // Listen for TTS audio chunks
      socket.on('question:audio', (data) => {
        console.log('Received audio chunk');
        setIsAISpeaking(true);
        playAudioChunk(data.audioChunk);
      });

      // Listen for audio playback complete
      socket.on('question:audio:complete', () => {
        console.log('Audio playback complete');
        setIsAISpeaking(false);
      });

      // Listen for transcription
      socket.on('transcription:partial', (data) => {
        setTranscript(data.transcript);
      });

      socket.on('transcription:final', (data) => {
        console.log('Final transcription:', data);
        setTranscript(data.text || data.transcript || '');
        setIsProcessing(false);
      });

      // Listen for evaluation and next question
      socket.on('evaluation:complete', (data) => {
        console.log('Evaluation:', data);
        setChatMessages(prev => [
          ...prev,
          {
            type: 'system',
            text: `Score: ${data.evaluation.score}/100 - ${data.evaluation.feedback}`,
            timestamp: Date.now()
          }
        ]);
      });

      socket.on('question:next', (data) => {
        console.log('Next question:', data);
        setCurrentQuestion(data.questionNumber);
        setCurrentQuestionText(data.question.text);
        setTranscript("");

        // Speak the next question
        speakText(data.question.text);
      });

      // Listen for interview complete
      socket.on('interview:complete', (data) => {
        console.log('Interview complete:', data);
        onComplete({
          ...data,
          recordedChunks: fullAudioChunksRef.current
        });
      });

      // Handle errors
      socket.on('error', (error) => {
        console.error('WebSocket error:', error);
        const errorMessage = error?.message || 'An unknown error occurred';
        setAlertConfig({
          isOpen: true,
          title: "Error",
          message: `Error: ${errorMessage}`,
          type: "error"
        });
      });

      // If socket is already connected when this runs (e.g. fast remount), emit start
      if (socket.connected && interviewDataRef.current?.id) {
        handleConnect();
      }

      return () => {
        socket.off('connect', handleConnect);
        socket.off('disconnect');
        socket.off('connect_error');
        socket.off('interview:ready');
        socket.off('question:audio');
        socket.off('question:audio:complete');
        socket.off('transcription:partial');
        socket.off('transcription:final');
        socket.off('evaluation:complete');
        socket.off('question:next');
        socket.off('interview:complete');
        socket.off('error');
      };
    } catch (error) {
      console.error('Socket initialization error:', error);
      setAlertConfig({
        isOpen: true,
        title: "Connection Error",
        message: "Failed to initialize WebSocket connection. Please refresh and try again.",
        type: "error"
      });
    }
  }, [backendToken]);

  // Handle exit/close - mark as 0 score if not completed
  const handleClose = async () => {
    // Check if interview is in progress
    if (socketRef.current && interviewData?.id) {
      try {
        // Emit end interview with incomplete flag
        socketRef.current.emit('interview:abort', {
          interviewId: interviewData.id
        });
      } catch (error) {
        console.error('Error aborting interview:', error);
      }
    }

    // Exit fullscreen if active
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(err => console.log('Exit fullscreen failed:', err));
    }

    onClose();
  };
  const speakText = (text) => {
    if (!text) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    setIsAISpeaking(true);

    // Small timeout to allow cancel to complete
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);

      // Store in ref to prevent garbage collection
      utteranceRef.current = utterance;

      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      // Find a good voice (prefer female English voice)
      let voices = window.speechSynthesis.getVoices();

      // If voices aren't loaded yet, try to load them
      if (voices.length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          voices = window.speechSynthesis.getVoices();
        };
      }

      const preferredVoice = voices.find(voice =>
        voice.lang.startsWith('en') && (voice.name.includes('Female') || voice.name.includes('Samantha') || voice.name.includes('Google US English'))
      ) || voices.find(voice => voice.lang.startsWith('en'));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onend = () => {
        console.log('[TTS] Speech finished');
        setIsAISpeaking(false);
        utteranceRef.current = null;
      };

      utterance.onerror = (event) => {
        console.error('[TTS] Speech error type:', event.error);
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          // specific error handling if needed
        }
        setIsAISpeaking(false);
        utteranceRef.current = null;
      };

      console.log('[TTS] Speaking:', text.substring(0, 50) + '...');
      try {
        window.speechSynthesis.speak(utterance);
      } catch (e) {
        console.error("[TTS] Exception calling speak:", e);
        setIsAISpeaking(false);
      }
    }, 100);
  };

  // Enter fullscreen mode
  const enterFullscreen = () => {
    const element = document.documentElement;
    if (element.requestFullscreen) {
      element.requestFullscreen().catch((err) => {
        console.log("Fullscreen request failed:", err);
      });
    } else if (element.webkitRequestFullscreen) {
      element.webkitRequestFullscreen();
    } else if (element.msRequestFullscreen) {
      element.msRequestFullscreen();
    }
  };

  // Exit fullscreen mode
  const exitFullscreen = () => {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  };

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (isFullscreen) {
      exitFullscreen();
    } else {
      enterFullscreen();
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Initialize audio context for playback
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();

    // Load voices for speech synthesis
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        console.log('[TTS] Voices loaded:', window.speechSynthesis.getVoices().length);
      };
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      // Cancel any ongoing speech
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Play audio chunk
  const playAudioChunk = async (base64Audio) => {
    try {
      const audioData = Uint8Array.from(atob(base64Audio), c => c.charCodeAt(0));
      const audioBuffer = await audioContextRef.current.decodeAudioData(audioData.buffer);

      audioQueueRef.current.push(audioBuffer);

      if (!isPlayingRef.current) {
        playNextAudio();
      }
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  const playNextAudio = () => {
    if (audioQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      return;
    }

    isPlayingRef.current = true;
    const audioBuffer = audioQueueRef.current.shift();
    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContextRef.current.destination);

    source.onended = () => {
      playNextAudio();
    };

    source.start(0);
  };

  // Initialize camera and audio on mount
  useEffect(() => {
    let mounted = true;

    // First check if interview is already completed
    const checkInterviewStatus = async () => {
      try {
        const response = await fetch(`https://kyorime.vercel.app/api/interviews/${interviewData.id}`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('backendToken')}`
          }
        });

        if (response.ok) {
          const { data } = await response.json();

          // If interview is completed or incomplete, show completion message
          if (data && (data.status === 'completed' || data.status === 'incomplete')) {
            setIsInterviewCompleted(true);
            setCompletedInterviewData(data);
            return; // Don't initialize media
          }
        }
      } catch (error) {
        console.error('Error checking interview status:', error);
      }

      // If not completed, proceed with normal initialization
      initMedia();
    };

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

          // Initialize MediaRecorder for audio only
          const audioStream = new MediaStream(mediaStream.getAudioTracks());
          const recorder = new MediaRecorder(audioStream, {
            mimeType: "audio/webm",
          });

          recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              audioChunksRef.current.push(event.data);
              fullAudioChunksRef.current.push(event.data); // Save to full recording
            }
          };

          recorder.onstop = () => {
            sendAudioToBackend();
          };

          setMediaRecorder(recorder);

          // Auto-enter fullscreen mode after media permissions granted
          setTimeout(() => {
            const element = document.documentElement;
            if (element.requestFullscreen) {
              element.requestFullscreen().catch((err) => {
                console.log("Fullscreen request failed:", err);
              });
            } else if (element.webkitRequestFullscreen) {
              element.webkitRequestFullscreen();
            } else if (element.msRequestFullscreen) {
              element.msRequestFullscreen();
            }
          }, 100);

          // Start interview via WebSocket
          if (socketRef.current && socketRef.current.connected) {
            console.log('Emitting interview:start with ID:', interviewData.id);
            socketRef.current.emit('interview:start', {
              interviewId: interviewData.id
            });
          } else {
            console.log('[Socket] Not connected yet, waiting for connection...');
            // Wait for connection and retry
            const checkConnection = setInterval(() => {
              if (socketRef.current && socketRef.current.connected) {
                console.log('[Socket] Connected! Emitting interview:start');
                socketRef.current.emit('interview:start', {
                  interviewId: interviewData.id
                });
                clearInterval(checkConnection);
              }
            }, 500);

            // Timeout after 10 seconds
            setTimeout(() => {
              clearInterval(checkConnection);
              if (!socketRef.current || !socketRef.current.connected) {
                setAlertConfig({
                  isOpen: true,
                  title: "Connection Timeout",
                  message: "Failed to connect to interview server. Please refresh and try again.",
                  type: "error",
                  onClose: handleClose
                });
              }
            }, 10000);
          }
        }
      } catch (error) {
        console.error("Error accessing media devices:", error);
        setAlertConfig({
          isOpen: true,
          title: "Permission Denied",
          message: "Unable to access camera/microphone. Please grant permissions and try again.",
          type: "error",
          onClose: handleClose
        });
      }
    };

    checkInterviewStatus();

    // Prevent body and html scroll
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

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
      // Restore body and html scroll
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, []);

  // Send audio to backend
  const sendAudioToBackend = async () => {
    if (audioChunksRef.current.length === 0) {
      console.log('[Interview] No audio chunks to send');
      setAlertConfig({
        isOpen: true,
        title: "No Audio Detected",
        message: "We couldn't hear anything. Please try speaking again.",
        type: "warning"
      });
      return;
    }

    console.log('[Interview] Sending audio to backend, chunks:', audioChunksRef.current.length);
    setIsProcessing(true);

    try {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      console.log('[Interview] Audio blob size:', audioBlob.size, 'bytes');

      if (audioBlob.size < 100) {
        console.warn('[Interview] Audio blob too small, ignoring');
        setIsProcessing(false);
        audioChunksRef.current = [];
        return;
      }

      // Use FileReader to convert to base64 - handles large files efficiently
      const base64Audio = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result.split(',')[1]; // Remove data:audio/webm;base64, prefix
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(audioBlob);
      });

      console.log('[Interview] Emitting audio:stop event with', base64Audio.length, 'characters');

      const currentInterviewId = interviewDataRef.current?.id;
      if (!currentInterviewId) {
        console.error('[Interview] No interview ID found');
        setAlertConfig({
          isOpen: true,
          title: "Error",
          message: "Session error: Missing interview ID. Please refresh.",
          type: "error"
        });
        setIsProcessing(false);
        return;
      }

      const socket = getSocket();
      if (socket && socket.connected) {
        socket.emit('audio:stop', {
          interviewId: currentInterviewId,
          audioData: base64Audio
        });
        console.log('[Interview] Audio sent successfully');
      } else {
        console.error('[Interview] Socket not connected!');

        setAlertConfig({
          isOpen: true,
          title: "Connection Lost",
          message: "Connection lost. Please refresh and try again.",
          type: "error"
        });
        setIsProcessing(false);
      }
    } catch (error) {
      console.error('[Interview] Error sending audio:', error);
      setAlertConfig({
        isOpen: true,
        title: "Error",
        message: "Failed to send audio. Please try again.",
        type: "error"
      });
      setIsProcessing(false);
    }

    audioChunksRef.current = [];
  };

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

  // Toggle microphone - Start/Stop Recording
  const toggleMic = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        if (!isMicOn) {
          // Start recording
          console.log('[Interview] Starting recording...');
          audioTrack.enabled = true;
          setIsMicOn(true);

          if (mediaRecorder && mediaRecorder.state === "inactive") {
            audioChunksRef.current = [];
            // Use 1000ms timeslice to ensure data is collected periodically
            mediaRecorder.start(1000);
            setIsRecording(true);
            console.log('[Interview] MediaRecorder started');
          }
        } else {
          // Stop recording and send audio
          console.log('[Interview] Stopping recording...');
          audioTrack.enabled = false;
          setIsMicOn(false);

          if (mediaRecorder && mediaRecorder.state === "recording") {
            mediaRecorder.stop();
            setIsRecording(false);
            console.log('[Interview] MediaRecorder stopped, sending audio...');
          }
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
    }
  };

  // End interview
  const handleEndInterview = () => {
    setShowEndConfirm(true);
  };

  const confirmEndInterview = () => {
    console.log('[Interview] Ending interview...');

    // Stop recording
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      console.log('[Interview] MediaRecorder stopped');
    }

    // Stop all media tracks
    if (stream) {
      stream.getTracks().forEach((track) => {
        track.stop();
        console.log('[Interview] Stopped track:', track.kind);
      });
    }

    // Cancel any ongoing speech
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      console.log('[Interview] Speech synthesis cancelled');
    }

    // Notify backend
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('interview:end', {
        interviewId: interviewData.id
      });
      console.log('[Interview] Sent interview:end event');
    } else {
      console.log('[Interview] Socket not connected, skipping interview:end event');
    }

    // Close the modal after a brief delay to allow cleanup
    setTimeout(() => {
      setShowEndConfirm(false);
    }, 500);
  };

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Completion Screen (if interview already completed)
  if (isInterviewCompleted) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
        <div className="max-w-md w-full bg-gradient-to-br from-neutral-900 to-neutral-950 rounded-2xl border border-cyan-500/30 p-8 text-center">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          {/* Message */}
          <h2 className="text-3xl font-bold text-white mb-4">
            Interview Already Completed!
          </h2>
          <p className="text-neutral-400 mb-8">
            {completedInterviewData?.status === 'completed'
              ? 'You have successfully completed this interview. View your results below.'
              : 'You exited this interview before completing it.'}
          </p>

          {/* Actions */}
          <div className="flex gap-4 justify-center">
            {completedInterviewData?.status === 'completed' && (
              <button
                onClick={() => {
                  if (completedInterviewData?.id) {
                    window.location.href = `/dashboard/ai-interview?id=${completedInterviewData.id}&view=results`;
                  }
                }}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all"
              >
                View Results
              </button>
            )}
            <button
              onClick={onClose}
              className="px-6 py-3 bg-neutral-800 text-white rounded-lg font-semibold hover:bg-neutral-700 transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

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
                {isRecording ? "Recording" : isProcessing ? "Processing..." : "Standby"}
              </span>
            </div>
            <div className="h-6 w-px bg-neutral-700" />
            <span className="text-cyan-400 font-mono">{formatTime(elapsedTime)}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-neutral-400 text-sm">
              Question {currentQuestion + 1}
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
            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full">
              <span className="text-cyan-400 font-medium flex items-center gap-2">
                <IconRobot size={20} />
                AI Interviewer
              </span>
            </div>

            {/* Exit Button */}
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleClose}
              className="absolute top-4 right-4 p-3 bg-red-500/20 hover:bg-red-500/40 backdrop-blur-sm rounded-full border border-red-500/30 transition-all"
              title="Exit Interview (Will mark as incomplete)"
            >
              <IconX size={24} className="text-red-400" />
            </motion.button>

            {/* Current Question Display */}
            <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-md p-6 rounded-xl border border-cyan-500/30">
              {!currentQuestionText && (
                <div className="flex items-center gap-3 text-cyan-400 mb-4">
                  <IconAlertCircle size={20} />
                  <span className="text-sm">Note: Audio playback temporarily disabled. Please read the question.</span>
                </div>
              )}
              <p className="text-white text-lg leading-relaxed">
                {currentQuestionText || "Connecting to interview session..."}
              </p>
              {currentQuestionText && !isRecording && (
                <div className="mt-4 text-cyan-400 text-sm flex items-center gap-2">
                  <IconMicrophone size={16} />
                  <span>Click the microphone button below to answer</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* User Video Panel */}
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
              className={`w-full h-full object-cover ${!isVideoOn ? 'invisible' : ''}`}
            />

            {/* Video Off Overlay */}
            {!isVideoOn && (
              <div className="absolute inset-0 flex items-center justify-center bg-neutral-900">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-32 h-32 bg-neutral-800 rounded-full flex items-center justify-center">
                    <IconUser size={64} className="text-neutral-600" />
                  </div>
                  <span className="text-neutral-400">Camera Off</span>
                </div>
              </div>
            )}

            {/* User Label */}
            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm px-4 py-2 rounded-full">
              <span className="text-white font-medium flex items-center gap-2">
                <IconUser size={20} />
                You
              </span>
            </div>

            {/* Transcript Display */}
            {transcript && (
              <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-md p-4 rounded-xl border border-green-500/30">
                <p className="text-green-400 text-sm">
                  <span className="font-semibold">You said: </span>
                  {transcript}
                </p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Bottom Controls */}
        <div className="bg-gradient-to-r from-neutral-900 to-neutral-950 px-6 py-6 flex items-center justify-between border-t border-cyan-500/20">
          {/* Left Controls */}
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleMic}
              className={`p-4 rounded-full transition-all ${isMicOn
                ? "bg-cyan-500 text-white"
                : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                }`}
            >
              {isMicOn ? (
                <IconMicrophone size={24} />
              ) : (
                <IconMicrophoneOff size={24} />
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleVideo}
              className={`p-4 rounded-full transition-all ${isVideoOn
                ? "bg-cyan-500 text-white"
                : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
                }`}
            >
              {isVideoOn ? <IconVideo size={24} /> : <IconVideoOff size={24} />}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="p-4 rounded-full bg-neutral-800 text-neutral-400 hover:bg-neutral-700 transition-all relative"
            >
              <IconMessage size={24} />
              {chatMessages.length > 0 && (
                <span className="absolute top-1 right-1 w-3 h-3 bg-cyan-500 rounded-full" />
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={toggleFullscreen}
              className="p-4 rounded-full bg-neutral-800 text-neutral-400 hover:bg-neutral-700 transition-all"
              title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
              {isFullscreen ? <IconMinimize size={24} /> : <IconMaximize size={24} />}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSettings(true)}
              className="p-4 rounded-full bg-neutral-800 text-neutral-400 hover:bg-neutral-700 transition-all"
            >
              <IconSettings size={24} />
            </motion.button>
          </div>

          {/* Center - End Interview Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleEndInterview}
            className="px-8 py-4 bg-red-500 hover:bg-red-600 text-white rounded-full font-medium flex items-center gap-2 transition-all"
          >
            <IconPhone size={20} />
            End Interview
          </motion.button>

          {/* Right Side - Placeholder */}
          <div className="w-48" />
        </div>
      </div>

      {/* Chat Sidebar */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed right-0 top-0 bottom-0 w-96 bg-neutral-900 border-l border-cyan-500/20 flex flex-col"
          >
            {/* Chat Header */}
            <div className="p-4 border-b border-neutral-800 flex items-center justify-between">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <IconMessage size={20} />
                Notes
              </h3>
              <button
                onClick={() => setIsChatOpen(false)}
                className="p-2 hover:bg-neutral-800 rounded-lg transition-colors"
              >
                <IconX size={20} className="text-neutral-400" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-xl ${msg.type === "user"
                      ? "bg-cyan-500 text-white"
                      : msg.type === "system"
                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                        : "bg-neutral-800 text-neutral-200"
                      }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-neutral-800">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendChatMessage()}
                  placeholder="Add a note..."
                  className="flex-1 bg-neutral-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <button
                  onClick={sendChatMessage}
                  className="p-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl transition-colors"
                >
                  <IconSend size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <InterviewSettings
            stream={stream}
            onClose={() => setShowSettings(false)}
          />
        )}
      </AnimatePresence>

      {/* End Interview Confirmation */}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setShowEndConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-neutral-900 p-8 rounded-2xl border border-red-500/30 max-w-md"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-red-500/20 rounded-full">
                  <IconAlertCircle size={32} className="text-red-500" />
                </div>
                <div>
                  <h3 className="text-white text-xl font-bold">End Interview?</h3>
                  <p className="text-neutral-400 text-sm">
                    This action cannot be undone
                  </p>
                </div>
              </div>

              <p className="text-neutral-300 mb-6">
                Are you sure you want to end the interview? Your responses will be
                evaluated and you'll receive your results.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowEndConfirm(false)}
                  className="flex-1 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl transition-colors"
                >
                  Continue Interview
                </button>
                <button
                  onClick={confirmEndInterview}
                  className="flex-1 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors"
                >
                  End Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InterviewInterface;

