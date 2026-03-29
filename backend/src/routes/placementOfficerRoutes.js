const express = require('express');
const router = express.Router();
const placementOfficerController = require('../controllers/placementOfficerController');
const { authenticate } = require('../middleware/auth');

/**
 * Public Placement Officer Routes
 */
router.post('/login', placementOfficerController.login);
router.get('/events', placementOfficerController.subscribeOfficerEvents);

/**
 * Protected Placement Officer Routes (Require Officer Token)
 */
// Apply authentication to all routes below this line
router.use(authenticate);

// Dashboard
router.get('/dashboard/stats', placementOfficerController.getDashboardStats);
router.get('/analytics', placementOfficerController.getAnalytics);

// Student Management
router.get('/students', placementOfficerController.getStudents);
router.get('/students/:id', placementOfficerController.getStudentDetails);

// Announcements
router.get('/announcements', placementOfficerController.getAnnouncements);
router.post('/announcements', placementOfficerController.createAnnouncement);

// Profile Management
router.get('/profile', placementOfficerController.getProfile);
router.put('/profile', placementOfficerController.updateProfile);
router.put('/profile/password', placementOfficerController.changePassword);

// Reports
router.post('/reports/generate', placementOfficerController.generateReport);
router.get('/reports/history', placementOfficerController.getReportHistory);
router.get('/reports/:id', placementOfficerController.getReportDetails);

module.exports = router;
