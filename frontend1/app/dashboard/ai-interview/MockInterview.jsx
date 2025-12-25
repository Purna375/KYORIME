import React, { useState } from 'react';
import { FaCamera } from 'react-icons/fa'; // For camera icon

function MockInterview() {
  const [isCameraOn, setIsCameraOn] = useState(false); // Toggles user camera on/off
  const [isInterviewStarted, setIsInterviewStarted] = useState(false); // Determines if interview has started
  const [isInterviewStopped, setIsInterviewStopped] = useState(false); // Determines if interview is stopped
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hello! Welcome to your mock interview.' },
    { sender: 'ai', text: 'Please tell me about yourself.' },
  ]);

  // Toggles the camera state (on/off)
  const handleCameraToggle = () => {
    setIsCameraOn(!isCameraOn);
  };

  // Simulates AI asking a question after the user responds
  const handleUserResponse = (text) => {
    setMessages([
      ...messages,
      { sender: 'user', text },
      { sender: 'ai', text: 'Tell me more about your experience.' },
    ]);
  };

  // Handles stopping the interview and showing the "Generate Feedback" button
  const handleStopInterview = () => {
    setIsInterviewStopped(true);
    setIsInterviewStarted(false); // Stops the interview flow
  };

  // Handles starting the interview
  const handleStartInterview = () => {
    setIsInterviewStarted(true);
  };

  return (
    <div className="flex flex-col h-screen max-w-6xl mx-auto p-6 text-white">
      {/* Heading */}
      <h1 className="text-4xl font-bold text-center mb-6">Mock Interview on "React Developer"</h1>

      {/* Flex container for AI and User */}
      <div className="flex justify-between gap-4 mb-6">
        {/* AI Container */}
        <div className="flex-1 h-[500px] bg-neutral-800 border-2 border-gray-600 rounded-xl flex justify-center items-center relative">
          {/* Display AI Avatar */}
          <div className="w-32 h-32 bg-gray-700 rounded-full flex items-center justify-center text-white text-4xl">
            🤖 {/* Placeholder for AI Avatar */}
          </div>
        </div>

        {/* User Camera Feed */}
        <div className="flex-1 h-[500px] bg-neutral-800 border-2 border-gray-600 rounded-xl flex justify-center items-center relative">
          {isCameraOn ? (
            <div className="w-full h-full bg-gray-700 rounded-full flex items-center justify-center text-white text-2xl">
              <p>Your Camera Feed</p> {/* Placeholder for the webcam feed */}
            </div>
          ) : (
            <div className="w-32 h-32 bg-blue-500 rounded-full flex items-center justify-center text-white text-3xl">
              <FaCamera />
            </div>
          )}
        </div>
      </div>

      {/* Chat Box */}
      <div className="h-[300px] bg-neutral-800 border-2 border-gray-600 rounded-xl p-4 overflow-y-auto mb-6">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  msg.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-neutral-700 text-neutral-300'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Buttons Section */}
      <div className="flex justify-between gap-4">
        {!isInterviewStarted ? (
          <button
            onClick={handleStartInterview}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all"
          >
            Start Interview
          </button>
        ) : (
          <button
            onClick={handleStopInterview}
            className="bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all"
          >
            Stop
          </button>
        )}

        {isInterviewStopped && (
          <button
            className="bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all"
          >
            Generate Feedback
          </button>
        )}
      </div>
    </div>
  );
}

export default MockInterview;

