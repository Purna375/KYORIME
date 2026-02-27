const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authenticate } = require('../middleware/auth');
const {
  uploadResume,
  getUserResumes,
  createInterview,
  getInterview,
  getInterviewResults,
  getUserInterviews,
  retakeInterview,
  deleteInterview,
} = require('../controllers/interviewController');

// Apply authentication to all interview routes
router.use(authenticate);

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

// Resume routes
router.post('/interviews/resumes/upload', upload.single('resume'), uploadResume);
router.get('/interviews/resumes', getUserResumes);

// Interview routes
router.post('/interviews', createInterview);
router.get('/interviews/:interviewId', getInterview);
router.get('/interviews/:interviewId/results', getInterviewResults);
router.get('/interviews', getUserInterviews);
router.post('/interviews/:interviewId/retake', retakeInterview);
router.delete('/interviews/:interviewId', deleteInterview);

module.exports = router;
