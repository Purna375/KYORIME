const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { syncUser, getCurrentUser } = require('../controllers/authController');

// All routes are protected with authentication middleware
router.use(protect);

// Route: /api/auth/sync - Sync user data from Clerk
router.get('/sync', syncUser);

// Route: /api/auth/me - Get current user profile
router.get('/me', getCurrentUser);

module.exports = router;