/**
 * Leaderboard Routes
 */

const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboardController');
const { authenticateToken } = require('../middleware/auth');

// Global leaderboards (public)
router.get('/students', leaderboardController.getStudents);
router.get('/colleges', leaderboardController.getColleges);

// User-specific (requires auth)
router.get('/my-rank', authenticateToken, leaderboardController.getMyRank);
router.get('/my-college/students', authenticateToken, leaderboardController.getMyCollegeStudents);
router.get('/my-college/departments', authenticateToken, leaderboardController.getMyCollegeDepartments);

module.exports = router;
