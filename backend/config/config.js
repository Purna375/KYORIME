require('dotenv').config();

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5000,
  clerkApiKey: process.env.CLERK_API_KEY,
  jwtSecret: process.env.JWT_SECRET, // Added default JWT secret
  geminiApiKey: process.env.GEMINI_API_KEY
};