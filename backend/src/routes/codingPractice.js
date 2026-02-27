/**
 * Coding Practice Routes
 */

const express = require('express');
const router = express.Router();
const codingPracticeController = require('../controllers/codingPracticeController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Problem Management
router.post('/generate-problem', codingPracticeController.generateProblem.bind(codingPracticeController));
router.get('/problems', codingPracticeController.getProblems.bind(codingPracticeController));
router.get('/problems/:problemId', codingPracticeController.getProblem.bind(codingPracticeController));
router.delete('/problems/:problemId', codingPracticeController.deleteProblem.bind(codingPracticeController));
router.delete('/problems/:problemId/history', codingPracticeController.deleteProblemHistory.bind(codingPracticeController));

// Code Submission and Execution
router.post('/submit', codingPracticeController.submitCode.bind(codingPracticeController));
router.get('/submissions/:submissionId', codingPracticeController.getSubmissionResults.bind(codingPracticeController));

// AI Feedback
router.post('/submissions/:submissionId/feedback', codingPracticeController.generateFeedback.bind(codingPracticeController));

// User Progress
router.get('/progress', codingPracticeController.getProgress.bind(codingPracticeController));

// Utility
router.get('/languages', codingPracticeController.getSupportedLanguages.bind(codingPracticeController));

module.exports = router;
