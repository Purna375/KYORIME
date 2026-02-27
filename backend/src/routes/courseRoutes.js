const express = require('express');
const router = express.Router();
const {
  generateCourse,
  generateCourseOutline,
  createCourseFromOutline,
  getCourses,
  getCourse,
  updateCourse,
  deleteCourse,
  getEnrolledCourses,
  enrollInCourse,
  updateEnrollmentProgress,
} = require('../controllers/courseController');

// Generate course with AI (Direct)
router.post('/generate', generateCourse);

// Generate course outline (Step 1)
router.post('/outline', generateCourseOutline);

// Create course from approved outline (Step 2)
router.post('/create-from-outline', createCourseFromOutline);

// Get enrolled courses for a user
router.get('/enrolled/user', getEnrolledCourses);

// Get all courses (with optional filters)
router.get('/', getCourses);

// Get single course by ID with chapters
router.get('/:id', getCourse);

// Update course
router.put('/:id', updateCourse);

// Delete course
router.delete('/:id', deleteCourse);

// Enroll in a course
router.post('/enroll', enrollInCourse);

// Update enrollment progress
router.put('/enrollment/:id/progress', updateEnrollmentProgress);

module.exports = router;
