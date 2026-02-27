const express = require('express');
const router = express.Router();

const aiLearningController = require('../controllers/aiLearningController');

const {
    generateCourseLayout,
    updateChapter,
    generateCourseContent,
    getUserCourses,
    getExploreCourses,
    getLibraryCourses,
    getCourseById,
    enrollCourse,
    updateProgress
} = aiLearningController;

const { authenticateToken } = require('../middleware/auth');

// Step 1: Generate course layout (called from modal)
router.post('/create-course', authenticateToken, generateCourseLayout);

// Step 2: Update chapter (when user edits and saves)
router.put('/courses/:courseId/chapters/:chapterId', authenticateToken, updateChapter);

// Step 3: Generate full course content with videos
router.post('/courses/:courseId/generate-content', authenticateToken, generateCourseContent);

// Enroll in a course (New)
router.post('/courses/:courseId/enroll', authenticateToken, enrollCourse);

// Get user's created courses ("Your Courses" tab)
router.get('/my-courses', authenticateToken, getUserCourses);

// Get user's enrolled courses ("Library" tab)
router.get('/library', authenticateToken, getLibraryCourses);

// Get all published courses ("Explore" tab)
router.get('/explore', getExploreCourses);

// Get single course by ID
router.get('/courses/:courseId', getCourseById);

// Update progress
// Update progress
router.put('/courses/:courseId/progress', authenticateToken, updateProgress);

// Delete course (new)
router.delete('/courses/:courseId', authenticateToken, aiLearningController.deleteCourse);

module.exports = router;
