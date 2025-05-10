const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  enhanceContent,
  generateSection
} = require('../controllers/aiController');

// All routes are protected with authentication middleware
router.use(protect);

// Route: /api/ai/enhance
router.post('/enhance', enhanceContent);

// Route: /api/ai/generate-section
router.post('/generate-section', generateSection);

module.exports = router;