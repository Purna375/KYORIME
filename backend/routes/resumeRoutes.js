const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createResume,
  getResumes,
  getResumeById,
  updateResume,
  deleteResume
} = require('../controllers/resumeController');

// All routes are protected with authentication middleware
router.use(protect);

// Route: /api/resumes
router.route('/')
  .post(createResume)  // Create a new resume
  .get(getResumes);    // Get all resumes for the authenticated user

// Route: /api/resumes/:id
router.route('/:id')
  .get(getResumeById)    // Get a specific resume
  .put(updateResume)     // Update a resume
  .delete(deleteResume); // Delete a resume

module.exports = router;