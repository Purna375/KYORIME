const express = require('express');
const router = express.Router();
const {
  generateResume,
  getResume,
  updateResume,
  getUserResumes,
  deleteResume,
  compileToPDF,
  previewPDF,
} = require('../controllers/resumeController');

// Generate resume from data
router.post('/generate', generateResume);

// Get single resume by ID
router.get('/:id', getResume);

// Update resume
router.put('/:id', updateResume);

// Get all resumes for a user
router.get('/user/:userId', getUserResumes);

// Delete resume
router.delete('/:id', deleteResume);

// Compile LaTeX to PDF
router.get('/:id/pdf', compileToPDF);

// Preview LaTeX as PDF (for editing)
router.post('/preview/pdf', previewPDF);

module.exports = router;
