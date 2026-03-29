import apiClient from './apiClient';

const dailyTaskAPI = {
    /**
     * Get today's generated tasks
     */
    async getTasks() {
        const response = await apiClient.get('/daily-tasks', { suppressErrorLog: true });
        return response;
    },

    /**
     * Force generate new tasks for today
     */
    async generateTasks() {
        const response = await apiClient.post('/daily-tasks/generate', {}, { suppressErrorLog: true });
        return response;
    },

    /**
     * Get Details of a single task
     * @param {string} taskId 
     */
    async getTaskById(taskId) {
        const response = await apiClient.get(`/daily-tasks/${taskId}`);
        return response;
    },

    /**
     * Mark task as complete or update progress
     * @param {string} taskId 
     * @param {number} score 
     */
    async completeTask(taskId, score) {
        const response = await apiClient.post(`/daily-tasks/${taskId}/complete`, { score });
        // Also trigger refresh of dashboard data if needed
        return response;
    }
};

export default dailyTaskAPI;
