const express = require('express');
const router = express.Router();
const {
  generateCoverLetter,
  getCoverLetter,
  updateCoverLetter,
  getUserCoverLetters,
  deleteCoverLetter,
  compileToPDF,
  previewPDF,
} = require('../controllers/coverLetterController');

// Generate cover letter
router.post('/generate', generateCoverLetter);

// Get by id
router.get('/:id', getCoverLetter);

// Update
router.put('/:id', updateCoverLetter);

// List by user
router.get('/user/:userId', getUserCoverLetters);

// Delete
router.delete('/:id', deleteCoverLetter);

// Compile to PDF
router.get('/:id/pdf', compileToPDF);

// Preview PDF from posted content
router.post('/preview/pdf', previewPDF);

module.exports = router;
