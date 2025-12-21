const express = require('express');
const router = express.Router();
const {
  generateCourse,
  getCourses,
  getCourse,
  updateCourse,
  deleteCourse,
  getEnrolledCourses,
  enrollInCourse,
  updateEnrollmentProgress,
} = require('../controllers/courseController');

// Generate course with AI
router.post('/generate', generateCourse);

// Get all courses (with optional filters)
router.get('/', getCourses);

// Get single course by ID with chapters
router.get('/:id', getCourse);

// Update course
router.put('/:id', updateCourse);

// Delete course
router.delete('/:id', deleteCourse);

// Get enrolled courses for a user
router.get('/enrolled/user', getEnrolledCourses);

// Enroll in a course
router.post('/enroll', enrollInCourse);

// Update enrollment progress
router.put('/enrollment/:id/progress', updateEnrollmentProgress);

module.exports = router;
