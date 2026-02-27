const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  generatePresentation,
  getUserPresentations,
  getPresentation,
  updatePresentation,
  deletePresentation,
  updateSlide
} = require('../controllers/presentationController');

// Apply authentication to all routes
router.use(authenticate);

// Presentation routes
router.post('/presentations/generate', generatePresentation);
router.get('/presentations', getUserPresentations);
router.get('/presentations/:presentationId', getPresentation);
router.patch('/presentations/:presentationId', updatePresentation);
router.delete('/presentations/:presentationId', deletePresentation);

// Slide routes
router.patch('/slides/:slideId', updateSlide);

module.exports = router;
