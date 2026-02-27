const express = require('express');
const router = express.Router();
const competitionController = require('../controllers/competitionController');
const { authenticate } = require('../middleware/auth');

// Get user notifications
router.get('/', authenticate, competitionController.getUserNotifications);

// Mark notification as read
router.patch('/:id/read', authenticate, competitionController.markNotificationAsRead);

// Mark all notifications as read
router.patch('/read-all', authenticate, competitionController.markAllNotificationsAsRead);

module.exports = router;
