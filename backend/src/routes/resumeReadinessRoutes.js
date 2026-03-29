const express = require('express');
const router = express.Router();
const multer = require('multer');
const { analyzeResumeCompliance, getUserAnalyses, getAnalysisById, deleteAnalysis } = require('../controllers/resumeReadinessController');
const { authenticate } = require('../middleware/auth');

// Use in-memory uploads for serverless compatibility (no filesystem writes).
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf' || file.mimetype === 'text/plain') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF and text files are allowed!'), false);
        }
    }
});

// Routes
router.post('/analyze', authenticate, upload.single('resume'), analyzeResumeCompliance);
router.get('/history', authenticate, getUserAnalyses);
router.get('/:id', authenticate, getAnalysisById);
router.delete('/:id', authenticate, deleteAnalysis);

module.exports = router;
