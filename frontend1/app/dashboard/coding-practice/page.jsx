'use client';

import { useState } from 'react';

export default function ChatPage() {
  const [input, setInput] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchWithTimeout = (url, options, timeout = 15000) => {
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timed out')), timeout)
      ),
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResponse('');

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Mock responses based on input
      const mockResponses = {
        default: "Hello! I'm a mock AI assistant. This is a simulated response since backend connections have been removed. How can I help you with your coding practice today?",
        "hello": "Hi there! Welcome to the coding practice area. I'm here to help you with programming questions and challenges.",
        "javascript": "JavaScript is a versatile programming language used for both frontend and backend development. Key concepts include variables, functions, objects, arrays, and asynchronous programming with promises and async/await.",
        "react": "React is a popular JavaScript library for building user interfaces. It uses components, JSX syntax, state management, and a virtual DOM for efficient rendering.",
        "python": "Python is known for its simplicity and readability. It's great for data science, web development, automation, and machine learning. Key features include dynamic typing and extensive libraries.",
        "algorithm": "Algorithms are step-by-step procedures for solving problems. Common types include sorting (bubble, quick, merge), searching (binary, linear), and graph algorithms (DFS, BFS, Dijkstra).",
        "data structure": "Common data structures include arrays, linked lists, stacks, queues, trees, graphs, hash tables, and heaps. Each has different time/space complexity trade-offs.",
        "sql": "SQL is used for managing relational databases. Key concepts include SELECT queries, JOIN operations, WHERE clauses, GROUP BY, and aggregate functions like COUNT, SUM, AVG.",
        "git": "Git is a distributed version control system. Essential commands include git init, git add, git commit, git push, git pull, and git branch for managing code versions.",
        "api": "APIs (Application Programming Interfaces) allow different software systems to communicate. REST APIs use HTTP methods (GET, POST, PUT, DELETE) and follow stateless principles."
      };

      // Find matching response or use default
      const inputLower = input.toLowerCase();
      let selectedResponse = mockResponses.default;

      for (const [key, response] of Object.entries(mockResponses)) {
        if (key !== 'default' && inputLower.includes(key)) {
          selectedResponse = response;
          break;
        }
      }

      setResponse(selectedResponse);
    } catch (err) {
      console.error(err);
      setResponse('Request failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Chat with OpenRouter (Fast Model)</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          className="w-full p-2 border border-gray-300 rounded"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          {loading ? 'Loading...' : 'Send'}
        </button>
      </form>
      {response && (
        <div className="mt-6 p-4 bg-gray-100 border rounded">
          <strong>Response:</strong>
          <p>{response}</p>
        </div>
      )}
    </div>
  );
}

