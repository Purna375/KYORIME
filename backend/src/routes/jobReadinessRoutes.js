const express = require('express');
const router = express.Router();
const multer = require('multer');

console.info('[jobReadinessRoutes] upload storage: memoryStorage (no temp dir writes)');

const upload = multer({ storage: multer.memoryStorage() });
const { initAssessment, submitAssessment, getHistory, getSession, deleteSession } = require('../controllers/jobReadinessController');
const { authenticate } = require('../middleware/auth');

// Endpoint to initialize assessment (Upload Resume + Role)
router.post('/init', authenticate, upload.single('resume'), initAssessment);

// Endpoint to submit and analyze assessment
router.post('/submit', authenticate, submitAssessment);

// Endpoint to fetch assessment history
router.get('/history', authenticate, getHistory);

// Endpoint to fetch single session details
router.get('/session/:id', authenticate, getSession);

// Endpoint to delete a session
router.delete('/session/:id', authenticate, deleteSession);

module.exports = router;
