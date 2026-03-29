const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');

/**
 * Public Admin Routes
 */
router.post('/login', adminController.adminLogin);
router.get('/events', adminController.subscribeAdminEvents);

/**
 * Protected Admin Routes (Require Admin Token)
 */
// Apply authentication to all routes below this line
router.use(authenticate);

// Dashboard Stats & Analytics
router.get('/stats', adminController.getDashboardStats);
router.get('/analytics', adminController.getAnalytics);

// User Management
router.get('/users', adminController.getUsers);
router.patch('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Placement Officers Management
router.get('/placement-officers', adminController.getPlacementOfficers);
router.post('/placement-officers', adminController.addPlacementOfficer);
router.delete('/placement-officers/:id', adminController.deletePlacementOfficer);
router.post('/placement-officers/:id/reset-password', adminController.resetPlacementOfficerPassword);

// Competition Monitoring
router.get('/competitions/:compId/participants', adminController.getCompetitionParticipants);
router.patch('/change-password', adminController.changeAdminPassword);

module.exports = router;
