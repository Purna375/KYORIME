const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  getUserProfile,
  upsertUserProfile,
  checkOnboardingStatus,
  completeOnboarding,
  getJobRoles,
  getUserRoles,
  selectJobRole,
  deleteUserAccount
} = require('../controllers/profileController');

// Profile routes
router.get('/profile', authenticate, getUserProfile);
router.post('/profile', authenticate, upsertUserProfile);
router.put('/profile', authenticate, upsertUserProfile);
router.delete('/delete-account', authenticate, deleteUserAccount);

// Onboarding routes
router.get('/onboarding/status', authenticate, checkOnboardingStatus);
router.post('/onboarding/complete', authenticate, completeOnboarding);

// Job roles routes
router.get('/roles', authenticate, getJobRoles);
router.get('/user-roles', authenticate, getUserRoles);
router.post('/select-role', authenticate, selectJobRole);

module.exports = router;
