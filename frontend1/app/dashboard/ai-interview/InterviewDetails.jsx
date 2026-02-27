import React from "react";
import { FaRobot } from "react-icons/fa";

function InterviewDetails({ onStart }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onStart(); // Switch to MockInterview
  };

  return (
    <div className="max-w-2xl m-auto bg-neutral-900 p-6 rounded-xl shadow-lg text-white">
      <h1 className="text-3xl font-bold mb-2 text-center">
        Start a New Mock Interview
      </h1>
      <p className="text-neutral-400 text-center mb-6">
        Choose a topic and customize your interview with Kyorime AI.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <label
            htmlFor="topic"
            className="block text-lg font-semibold mb-1 text-neutral-200"
          >
            Interview Topic <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="topic"
            required
            className="w-full p-3 rounded-lg bg-neutral-800 border border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g. Frontend Developer"
          />
        </div>

        <div>
          <label
            htmlFor="details"
            className="block text-lg font-semibold mb-1 text-neutral-200"
          >
            Additional Details (Optional)
          </label>
          <textarea
            id="details"
            rows={4}
            className="w-full p-3 rounded-lg bg-neutral-800 border border-neutral-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g. Focus on React, Tailwind, and API integration"
          />
        </div>

        <button
          type="submit"
          className="flex gap-2 justify-center items-center relative overflow-hidden bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl transition font-medium text-lg"
        >
          <FaRobot className="text-xl" />
          <span className="relative z-10">Start Interview</span>
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        </button>
      </form>
    </div>
  );
}

export default InterviewDetails;

