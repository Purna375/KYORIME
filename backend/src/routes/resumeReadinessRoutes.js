const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { analyzeResumeCompliance, getUserAnalyses, getAnalysisById, deleteAnalysis } = require('../controllers/resumeReadinessController');
const { authenticate } = require('../middleware/auth');

// Configure Multer for temp storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'tmp/'); // Ensure this directory exists or use os.tmpdir() but local tmp is fine for development
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf' || file.mimetype === 'text/plain') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF and text files are allowed!'), false);
        }
    }
});

// Ensure tmp directory exists
const fs = require('fs');
if (!fs.existsSync('tmp')) {
    fs.mkdirSync('tmp');
}

// Routes
router.post('/analyze', authenticate, upload.single('resume'), analyzeResumeCompliance);
router.get('/history', authenticate, getUserAnalyses);
router.get('/:id', authenticate, getAnalysisById);
router.delete('/:id', authenticate, deleteAnalysis);

module.exports = router;
