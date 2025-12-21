const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const syncController = require('../controllers/sync.controller');
const validate = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { registerSchema, loginSchema, refreshTokenSchema } = require('../utils/validators');

// Public routes
router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/refresh', validate(refreshTokenSchema), authController.refreshToken);
router.post('/logout', authController.logout);

// Sync user from Supabase
router.post('/sync', syncController.syncUser);

// OAuth routes
router.get('/oauth/:provider', authController.oauthLogin);
router.get('/oauth/callback', authController.oauthCallback);

// Protected routes
router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;
