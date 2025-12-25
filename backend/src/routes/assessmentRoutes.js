const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getAssessmentQuestions,
  startAssessment,
  submitAssessment,
  getJobReadinessScore,
  getAssessmentHistory
} = require('../controllers/assessmentController');

// Assessment routes
// Prefer role name via query: /questions?role=Data Scientist
router.get('/questions/:roleId', authenticate, getAssessmentQuestions);
router.get('/questions', authenticate, getAssessmentQuestions);
router.post('/start', authenticate, startAssessment);
router.post('/submit', authenticate, submitAssessment);
router.get('/history', authenticate, getAssessmentHistory);

// Job readiness score routes
router.get('/score', authenticate, getJobReadinessScore);
router.get('/score/:roleId', authenticate, getJobReadinessScore);

module.exports = router;
