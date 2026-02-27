const express = require('express');
const router = express.Router();
const competitionController = require('../controllers/competitionController');
const { authenticate, optionalAuth } = require('../middleware/auth');

// ===================================================================
// PUBLIC/STUDENT ROUTES
// ===================================================================

// Competition browsing
router.get('/', optionalAuth, competitionController.getCompetitions);
router.get('/:id', competitionController.getCompetitionById);

// Registration
router.post('/:id/register', authenticate, competitionController.registerForCompetition);
router.delete('/:id/register', authenticate, competitionController.cancelRegistration);
router.get('/my-registrations', authenticate, competitionController.getMyRegistrations);
router.get('/:id/registration-status', authenticate, competitionController.checkRegistrationStatus);

// Participation
router.post('/:compId/submit', authenticate, competitionController.submitCompetition);

// Public - View announcements and leaderboard
router.get('/:id/announcements', competitionController.getAnnouncements);
router.get('/:id/leaderboard', competitionController.getLeaderboard);

// ===================================================================
// ADMIN ROUTES
// ===================================================================

// Competition management
router.post('/create', authenticate, competitionController.createCompetition);
router.post('/:compId/sections/:sectionId/generate', authenticate, competitionController.generateSectionQuestions);
router.patch('/:compId/publish', authenticate, competitionController.publishCompetition);
router.delete('/:id', authenticate, competitionController.deleteCompetition);
router.patch('/:id/end', authenticate, competitionController.endCompetition);

// Admin - View registrations
router.get('/:id/admin/registrations', authenticate, competitionController.getCompetitionRegistrations);

// Admin - Announcements
router.post('/:id/announcements', authenticate, competitionController.createAnnouncement);
router.delete('/:id/announcements/:announcementId', authenticate, competitionController.deleteAnnouncement);

// Admin - Broadcast & Management
router.post('/:id/broadcast', authenticate, competitionController.broadcastNotification);
router.patch('/:id/registrations/:registrationId/status', authenticate, competitionController.updateRegistrationStatus);

// Admin - Results
router.post('/:id/results', authenticate, competitionController.submitResults);

module.exports = router;
