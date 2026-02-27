import { apiService } from './api'; // Asuming a base API wrapper exists

export const dailyTaskAPI = {
    // Get today's tasks
    getTasks: async () => {
        try {
            // Assuming apiService handles base URL and auth headers
            // If no apiService, standard fetch:
            // const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/daily-tasks`, { headers: ... })
            return await apiService.get('/daily-tasks');
        } catch (error) {
            console.error("Error fetching daily tasks", error);
            return { success: false, message: error.message };
        }
    },

    // Generate new tasks
    generateTasks: async () => {
        try {
            return await apiService.post('/daily-tasks/generate', {});
        } catch (error) {
            console.error("Error generating tasks", error);
            return { success: false, message: error.message };
        }
    },

    // Get single task details
    getTaskById: async (taskId) => {
        try {
            return await apiService.get(`/daily-tasks/${taskId}`);
        } catch (error) {
            console.error("Error fetching task detail", error);
            return { success: false, message: error.message };
        }
    },

    // Complete Task
    completeTask: async (taskId, score) => {
        try {
            return await apiService.post(`/daily-tasks/${taskId}/complete`, { score });
        } catch (error) {
            console.error("Error completing task", error);
            return { success: false, message: error.message };
        }
    }
};
