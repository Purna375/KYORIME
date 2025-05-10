const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createCoverLetter,
  getCoverLetters,
  getCoverLetterById,
  updateCoverLetter,
  deleteCoverLetter
} = require('../controllers/coverLetterController');

// All routes are protected with authentication middleware
router.use(protect);

// Route: /api/cover-letters
router.route('/')
  .post(createCoverLetter)  // Create a new cover letter
  .get(getCoverLetters);    // Get all cover letters for the authenticated user

// Route: /api/cover-letters/:id
router.route('/:id')
  .get(getCoverLetterById)    // Get a specific cover letter
  .put(updateCoverLetter)     // Update a cover letter
  .delete(deleteCoverLetter); // Delete a cover letter

module.exports = router;