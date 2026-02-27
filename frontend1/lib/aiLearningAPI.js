/**
 * AI Learning Center API Client
 * 
 * Frontend API functions for AI Learning Center module
 */

import apiClient from './apiClient';

const aiLearningAPI = {
    /**
     * Step 1: Generate course layout (called from modal)
     * @param {Object} params - Course generation parameters
     * @returns {Promise<Object>} Generated course layout with chapters
     */
    async createCourse({ topic, description, difficulty, duration, chapters, video }) {
        const response = await apiClient.post('/ai-learning/create-course', {
            topic,
            description,
            difficulty,
            duration,
            chapters,
            video
        });
        return response;
    },

    /**
     * Step 2: Update a chapter
     * @param {string} courseId - Course ID
     * @param {string} chapterId - Chapter ID
     * @param {Object} updates - Chapter updates
     * @returns {Promise<Object>} Updated chapter
     */
    async updateChapter(courseId, chapterId, updates) {
        const response = await apiClient.put(
            `/ai-learning/courses/${courseId}/chapters/${chapterId}`,
            updates
        );
        return response;
    },

    /**
     * Step 3: Generate full course content with AI and YouTube videos
     * @param {string} courseId - Course ID
     * @returns {Promise<Object>} Course with generated content and videos
     */
    async generateCourseContent(courseId) {
        const response = await apiClient.post(
            `/ai-learning/courses/${courseId}/generate-content`
        );
        return response;
    },

    /**
     * Get user's enrolled courses ("Your Courses" tab)
     * @returns {Promise<Array>} List of enrolled courses
     */
    async getUserCourses() {
        const response = await apiClient.get('/ai-learning/my-courses');
        return response;
    },

    /**
     * Get all published courses ("Explore" tab)
     * @returns {Promise<Array>} List of published courses
     */
    async getExploreCourses() {
        const response = await apiClient.get('/ai-learning/explore');
        return response;
    },

    /**
     * Get single course by ID
     * @param {string} courseId - Course ID
     * @returns {Promise<Object>} Course details with chapters
     */
    async getCourse(courseId) {
        const response = await apiClient.get(`/ai-learning/courses/${courseId}`);
        return response;
    },

    /**
     * Get user's enrolled courses ("Library" tab)
     * @returns {Promise<Array>} List of enrolled courses with progress
     */
    async getEnrolledCourses() {
        const response = await apiClient.get('/ai-learning/library');
        return response;
    },

    /**
     * Enroll in a course
     * @param {string} courseId - Course ID
     */
    async enrollCourse(courseId) {
        const response = await apiClient.post(`/ai-learning/courses/${courseId}/enroll`);
        return response;
    },

    /**
     * Update course progress
     */
    async updateProgress(courseId, progress) {
        return apiClient.put(`/ai-learning/courses/${courseId}/progress`, { progress });
    },

    /**
     * Enroll in a course (moves from Explore to Your Courses)
     * @param {string} courseId - Course ID
     * @returns {Promise<Object>} Enrollment details
     */
    async enrollInCourse(courseId) {
        const response = await apiClient.post('/courses/enroll', {
            courseId
        });
        return response;
    },

    /**
     * Delete a course
     * @param {string} courseId - Course ID
     */
    async deleteCourse(courseId) {
        const response = await apiClient.delete(`/ai-learning/courses/${courseId}`);
        return response;
    }
};

export default aiLearningAPI;
