/**
 * Coding Practice API Client
 * 
 * Frontend API functions for coding practice module
 */

import apiClient from './apiClient';

const codingPracticeAPI = {
    /**
     * Generate a new coding problem
     * @param {Object} params - Generation parameters
     * @param {string} params.role - Job role (e.g., "Backend Developer")
     * @param {string} params.competitionType - Competition type (optional)
     * @param {string} params.difficulty - Difficulty level (optional)
     * @param {string} params.category - Problem category (optional)
     * @returns {Promise<Object>} Generated problem
     */
    async generateProblem({ role, competitionType, difficulty, category }) {
        const response = await apiClient.post('/coding-practice/generate-problem', {
            role,
            competitionType,
            difficulty,
            category
        });
        return response;
    },

    /**
     * Get all problems (with optional filters)
     * @param {Object} filters - Filter options
     * @returns {Promise<Array>} List of problems
     */
    async getProblems(filters = {}) {
        const response = await apiClient.get('/coding-practice/problems', {
            params: filters
        });
        return response;
    },

    /**
     * Get a specific problem by ID
     * @param {string} problemId - Problem ID
     * @returns {Promise<Object>} Problem details
     */
    async getProblem(problemId) {
        const response = await apiClient.get(`/coding-practice/problems/${problemId}`);
        return response;
    },

    /**
     * Submit code for evaluation
     * @param {Object} submission - Submission data
     * @param {string} submission.problemId - Problem ID
     * @param {string} submission.code - User's code
     * @param {string} submission.language - Programming language
     * @returns {Promise<Object>} Submission response
     */
    async submitCode({ problemId, code, language }) {
        const response = await apiClient.post('/coding-practice/submit', {
            problemId,
            code,
            language
        });
        return response;
    },

    /**
     * Get submission results
     * @param {string} submissionId - Submission ID
     * @returns {Promise<Object>} Submission results
     */
    async getSubmissionResults(submissionId) {
        const response = await apiClient.get(`/coding-practice/submissions/${submissionId}`);
        return response;
    },

    /**
     * Poll submission until it's completed
     * @param {string} submissionId - Submission ID
     * @param {number} maxAttempts - Maximum polling attempts
     * @param {number} interval - Polling interval (ms)
     * @returns {Promise<Object>} Final submission results
     */
    async pollSubmission(submissionId, maxAttempts = 30, interval = 2000) {
        let attempts = 0;

        while (attempts < maxAttempts) {
            const result = await this.getSubmissionResults(submissionId);

            if (result.submission.status === 'Completed' || result.submission.status === 'Error') {
                return result;
            }

            await new Promise(resolve => setTimeout(resolve, interval));
            attempts++;
        }

        throw new Error('Submission polling timeout');
    },

    /**
     * Generate AI feedback for a submission
     * @param {string} submissionId - Submission ID
     * @returns {Promise<Object>} AI feedback
     */
    async generateFeedback(submissionId) {
        // Pass empty body and suppressErrorLog as this frequently returns 400 while processing
        const response = await apiClient.post(
            `/coding-practice/submissions/${submissionId}/feedback`,
            {},
            { suppressErrorLog: true, throwOnError: false }
        );
        return response;
    },

    /**
     * Get user's coding practice progress
     * @returns {Promise<Object>} User progress data
     */
    async getProgress() {
        const response = await apiClient.get('/coding-practice/progress', { suppressErrorLog: true });
        return response;
    },

    /**
     * Get supported programming languages
     * @returns {Promise<Array>} List of supported languages
     */
    async getSupportedLanguages() {
        const response = await apiClient.get('/coding-practice/languages');
        return response;
    },
    /**
     * Delete problem history
     */
    async deleteProblemHistory(problemId) {
        const response = await apiClient.delete(`/coding-practice/problems/${problemId}/history`);
        return response;
    },
    async deleteProblem(problemId) {
        const response = await apiClient.delete(`/coding-practice/problems/${problemId}`);
        return response;
    },
};

export default codingPracticeAPI;
