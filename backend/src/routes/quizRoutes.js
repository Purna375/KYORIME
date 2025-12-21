const express = require('express');
const router = express.Router();
const {
  generateQuiz,
  getQuiz,
  getQuizQuestions,
  submitQuiz,
  getUserAttempts,
} = require('../controllers/quizController');

// Generate new quiz
router.post('/generate', generateQuiz);

// Get quiz details
router.get('/:id', getQuiz);

// Get quiz questions (without answers)
router.get('/:id/questions', getQuizQuestions);

// Submit quiz and get results
router.post('/submit', submitQuiz);

// Get user's quiz attempts
router.get('/user/:userId/attempts', getUserAttempts);

module.exports = router;
