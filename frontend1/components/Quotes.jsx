import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

function QuotesComponent() {
  const [quote, setQuote] = useState({
    text: "Loading your daily inspiration...",
    author: "",
  });
  const [loading, setLoading] = useState(true);
  
  // Function to get today's date in YYYY-MM-DD format
  const getTodayString = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(today.getDate()).padStart(2, "0")}`;
  };

  // Static quotes as fallback if API fails, now including anime quotes
  const staticQuotes = [
    // Anime quotes from characters
    { text: "Those who forgive themselves, and are able to accept their true nature... They are the strong ones.", author: "Itachi Uchiha" },
    { text: "In this world, wherever there is light - there are also shadows.", author: "Madara Uchiha" },
    { text: "If you don't fight, you can't win.", author: "Eren Yeager" },
    { text: "People's lives don't end when they die. It ends when they lose faith.", author: "Itachi Uchiha" },
    { text: "Wake up to reality! Nothing ever goes as planned in this accursed world.", author: "Madara Uchiha" },
    { text: "If you win, you live. If you lose, you die. If you don't fight, you can't win.", author: "Eren Yeager" },
    { text: "Knowledge and awareness are vague, and perhaps better called illusions.", author: "Itachi Uchiha" },
    { text: "The longer you live, the more you realize that reality is just made of pain, suffering, and emptiness.", author: "Madara Uchiha" },
    { text: "It's us who gives meaning to our comrades' lives.", author: "Erwin Smith" },
    { text: "The only ones who should kill are those prepared to be killed!", author: "Lelouch Lamperouge" },
    // Original quotes
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "It's not whether you get knocked down, it's whether you get up.", author: "Vince Lombardi" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "I have not failed. I've just found 10,000 ways that won't work.", author: "Thomas Edison" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "The only limit to our realization of tomorrow is our doubts of today.", author: "Franklin D. Roosevelt" },
    { text: "Quality is not an act, it is a habit.", author: "Aristotle" }
  ];

  // Generate a seed based on the current date only
 const generateSeed = () => {
    const dateStr = getTodayString();
    return Array.from(dateStr).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  };


  // Get a static quote based on the date and time
  const getStaticQuote = () => {
    const seed = generateSeed();
    return staticQuotes[seed % staticQuotes.length];
  };

  useEffect(() => {
    const currentDate = getTodayString();
    const storedDate = localStorage.getItem("quoteDate");
    const storedQuote = localStorage.getItem("dailyQuote");

    // Check if we already have today's quote
    if (storedDate === currentDate && storedQuote) {
      // We have today's quote stored, use it
      setQuote(JSON.parse(storedQuote));
      setLoading(false);
      return;
    }

    // We need a new quote - using mock data instead of API
    const generateQuote = async () => {
      try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Mock quotes based on categories
        const mockQuotes = [
          { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
          { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
          { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
          { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
          { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
          { text: "Success is not final, failure is not fatal: It is the courage to continue that counts.", author: "Winston Churchill" },
          { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
          { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
          { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
          { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
          { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
          { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
          { text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
          { text: "The only person you are destined to become is the person you decide to be.", author: "Ralph Waldo Emerson" },
          { text: "Go confidently in the direction of your dreams.", author: "Henry David Thoreau" }
        ];

        // Select a quote based on the current date for consistency
        const today = new Date();
        const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
        const selectedQuote = mockQuotes[seed % mockQuotes.length];

        const newQuote = {
          text: selectedQuote.text,
          author: selectedQuote.author,
        };

        setQuote(newQuote);
        saveQuoteToLocalStorage(newQuote, currentDate);
      } catch (error) {
        console.error("Error in quote generation:", error);

        // Final fallback
        const fallbackQuote = getStaticQuote();
        setQuote(fallbackQuote);
        saveQuoteToLocalStorage(fallbackQuote, currentDate);
      } finally {
        setLoading(false);
      }
    };

    // Helper function to save quote to localStorage
    const saveQuoteToLocalStorage = (quoteData, date) => {
      localStorage.setItem("dailyQuote", JSON.stringify(quoteData));
      localStorage.setItem("quoteDate", date);
    };

    // Start the quote generation process
    generateQuote();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="px-4 py-6"
    >
      {loading ? (
        <div className="flex flex-col items-center">
          <motion.div
            className="h-4 w-3/4 bg-neutral-700 rounded-full mb-4"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.div
            className="h-4 w-1/2 bg-neutral-700 rounded-full"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
          />
        </div>
      ) : (
        <div className="text-center">
          <motion.p
            className="text-gray-200 text-lg font-light italic mb-2"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            "{quote.text}"
          </motion.p>
          <motion.p
            className="text-cyan-400 text-sm"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            — {quote.author}
          </motion.p>
        </div>
      )}
    </motion.div>
  );
}

export default QuotesComponent;
