const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { ClerkExpressWithAuth } = require('@clerk/clerk-sdk-node');
const { errorHandler } = require('./middleware/errorMiddleware');
const resumeRoutes = require('./routes/resumeRoutes');
const coverLetterRoutes = require('./routes/coverLetterRoutes'); // Add cover letter routes
const aiRoutes = require('./routes/aiRoutes');
const authRoutes = require('./routes/authRoutes');
const bodyParser = require('body-parser');
const { testConnection, initDatabase } = require('./config/db');
const config = require('./config/config');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors({
  origin: ['http://localhost:3000', process.env.FRONTEND_URL].filter(Boolean),
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));

app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Apply Clerk middleware globally
app.use(ClerkExpressWithAuth());

// Routes
app.use('/api/resumes', resumeRoutes);
app.use('/api/cover-letters', coverLetterRoutes); // Add this new route
app.use('/api/ai', aiRoutes);
app.use('/api/auth', authRoutes);

// Basic route for testing
app.get('/', (req, res) => {
  res.send('AI Resume Builder API is running');
});

// Testing route for authentication
app.get('/api/auth/test', (req, res) => {
  if (!req.auth?.userId) {
    return res.status(401).json({
      success: false,
      message: 'Authentication failed'
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Authentication successful',
    userId: req.auth.userId
  });
});

// Error handling middleware
app.use(errorHandler);

// Initialize database and start server
(async () => {
  try {
    // Test database connection
    const isConnected = await testConnection();
    
    if (isConnected) {
      // Initialize database tables
      await initDatabase();
      
      // Start the server
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    } else {
      console.error('Server not started due to database connection failure');
    }
  } catch (error) {
    console.error('Failed to start server:', error);
  }
})();