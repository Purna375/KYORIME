require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const http = require('http');
const logger = require('./utils/logger');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const { initializeSocket } = require('./websocket/interviewSocket');
const cronService = require('../services/cronService');

// Import routes
const authRoutes = require('./routes/auth.routes');
const projectIdeaRoutes = require('./routes/projectIdeaRoutes');
const portfolioRoutes = require('./routes/portfolioRoutes');
const quizRoutes = require('./routes/quizRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const coverLetterRoutes = require('./routes/coverLetterRoutes');
const courseRoutes = require('./routes/courseRoutes');
const profileRoutes = require('./routes/profileRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const skillRoutes = require('./routes/skillRoutes');
const interviewRoutes = require('./routes/interview.routes');
const presentationRoutes = require('./routes/presentation.routes');
const codingPracticeRoutes = require('./routes/codingPractice');
const aiLearningRoutes = require('./routes/aiLearning');
const resumeReadinessRoutes = require('./routes/resumeReadinessRoutes');
const competitionRoutes = require('./routes/competitionRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const isServerlessRuntime = Boolean(
  process.env.VERCEL ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.NOW_REGION ||
  process.env.VERCEL_ENV
);

let server = null;

if (!isServerlessRuntime) {
  server = http.createServer(app);

  // Initialize WebSocket server
  initializeSocket(server);
  logger.info('✅ WebSocket server initialized');

  // Initialize cron jobs for automated tasks
  cronService.start();
  logger.info('✅ Cron jobs initialized');
}

// Middleware
app.use(helmet()); // Security headers
const configuredOrigins = [
  process.env.FRONTEND_URL,
  process.env.ADMIN_URL,
  process.env.PLACEMENT_OFFICER_URL,
  process.env.FRONTEND1_URL,
  process.env.FRONTEND_APP_URL,
  process.env.ADMIN_APP_URL,
  process.env.PLACEMENT_OFFICER_APP_URL,
];

const additionalOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const staticLocalOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:3003',
  'https://kyorime-app.vercel.app',
  'https://kyorime-tnze.vercel.app',
];

const allowedOrigins = new Set([
  ...configuredOrigins.filter(Boolean),
  ...additionalOrigins,
  ...staticLocalOrigins,
]);

const isTrustedVercelPreviewOrigin = (origin) =>
  /^https:\/\/[a-z0-9-]+(?:-[a-z0-9-]+)*\.vercel\.app$/i.test(origin);

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, or server-to-server)
    if (!origin) return callback(null, true);
    
    // In development, allow all localhost origins
    if (process.env.NODE_ENV !== 'production') {
      if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        return callback(null, true);
      }
    }

    if (allowedOrigins.has(origin) || isTrustedVercelPreviewOrigin(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Not allowed by CORS: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(compression()); // Compress responses
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim())
    }
  }));
}

// Public routes (before rate limiting)
app.use('/api/leaderboard', leaderboardRoutes);

// Rate limiting
app.use('/api/', apiLimiter);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Root/status endpoint for platform probes and manual browser checks.
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Kyorime backend is live',
    health: '/health',
    timestamp: new Date().toISOString()
  });
});

// Avoid noisy 404 logs for automatic browser favicon requests.
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

app.get('/favicon.png', (req, res) => {
  res.status(204).end();
});

// API routes
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/placement-officer', require('./routes/placementOfficerRoutes'));
app.use('/api/auth', authRoutes);
app.use('/api/competitions', competitionRoutes);
app.use('/api/notifications', require('./routes/notificationRoutes')); // Notification routes
app.use('/api/project-ideas', projectIdeaRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/cover-letter', coverLetterRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api', interviewRoutes); // AI Mock Interview routes
app.use('/api', presentationRoutes); // AI Presentation Builder routes
app.use('/api/coding-practice', codingPracticeRoutes); // Coding Practice routes
app.use('/api/ai-learning', aiLearningRoutes); // AI Learning Center routes
app.use('/api/resume-readiness', resumeReadinessRoutes);
app.use('/api/job-readiness', require('./routes/jobReadinessRoutes'));
app.use('/api/daily-tasks', require('./routes/dailyTaskRoutes'));

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

if (!isServerlessRuntime) {
  // Start server (using http server for WebSocket)
  server.listen(PORT, () => {
    logger.info(`🚀 Server is running on port ${PORT}`);
    logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`🌐 CORS enabled for: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
    logger.info(`🎤 AI Mock Interview WebSocket ready`);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err) => {
    logger.error('Unhandled Promise Rejection:', err);
    process.exit(1);
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err);
    process.exit(1);
  });
}

module.exports = app;
