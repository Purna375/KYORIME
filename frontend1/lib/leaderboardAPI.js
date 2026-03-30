/**
 * Leaderboard API Client
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api';

const leaderboardAPI = {
    /**
     * Get global student leaderboard
     */
    async getStudents(limit = 10) {
        try {
            console.log('[LeaderboardAPI] Fetching students...', `${API_URL}/leaderboard/students?limit=${limit}`);
            const response = await fetch(`${API_URL}/leaderboard/students?limit=${limit}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            console.log('[LeaderboardAPI] Response status:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('[LeaderboardAPI] Error response:', errorText);
                return { success: false, error: `HTTP ${response.status}: ${errorText}` };
            }

            const data = await response.json();
            console.log('[LeaderboardAPI] Success! Received', data.leaderboard?.length || 0, 'entries');
            return data;
        } catch (error) {
            console.error('[LeaderboardAPI] Fetch error:', error);
            return { success: false, error: error.message, leaderboard: [] };
        }
    },

    /**
     * Get user's rank
     */
    async getMyRank() {
        try {
            const token = localStorage.getItem('backend_token');
            if (!token) {
                return { success: false, error: 'Not authenticated' };
            }

            const response = await fetch(`${API_URL}/leaderboard/my-rank`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Get my rank error:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Get college-specific leaderboard
     */
    async getCollegeLeaderboard(collegeName, limit = 10) {
        try {
            const response = await fetch(`${API_URL}/leaderboard/college/${encodeURIComponent(collegeName)}?limit=${limit}`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Get college leaderboard error:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Get global colleges leaderboard
     */
    async getColleges(limit = 10) {
        try {
            console.log('[LeaderboardAPI] Fetching colleges...');
            const response = await fetch(`${API_URL}/leaderboard/colleges?limit=${limit}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('[LeaderboardAPI] Error response:', errorText);
                return { success: false, error: `HTTP ${response.status}: ${errorText}` };
            }

            const data = await response.json();
            console.log('[LeaderboardAPI] Colleges received:', data.leaderboard?.length || 0);
            return data;
        } catch (error) {
            console.error('[LeaderboardAPI] Fetch error:', error);
            return { success: false, error: error.message, leaderboard: [] };
        }
    },

    /**
     * Get my college students leaderboard
     */
    async getMyCollegeStudents(limit = 10) {
        try {
            const token = localStorage.getItem('backend_token');
            if (!token) {
                return { success: false, error: 'Not authenticated' };
            }

            console.log('[LeaderboardAPI] Fetching my college students...');
            const response = await fetch(`${API_URL}/leaderboard/my-college/students?limit=${limit}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                return { success: false, error: `HTTP ${response.status}: ${errorText}` };
            }

            const data = await response.json();
            console.log('[LeaderboardAPI] My college students received:', data.leaderboard?.length || 0);
            return data;
        } catch (error) {
            console.error('[LeaderboardAPI] Fetch error:', error);
            return { success: false, error: error.message, leaderboard: [] };
        }
    },

    /**
     * Get my college departments leaderboard
     */
    async getMyCollegeDepartments(limit = 10) {
        try {
            const token = localStorage.getItem('backend_token');
            if (!token) {
                return { success: false, error: 'Not authenticated' };
            }

            console.log('[LeaderboardAPI] Fetching my college departments...');
            const response = await fetch(`${API_URL}/leaderboard/my-college/departments?limit=${limit}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                return { success: false, error: `HTTP ${response.status}: ${errorText}` };
            }

            const data = await response.json();
            console.log('[LeaderboardAPI] My college departments received:', data.leaderboard?.length || 0);
            return data;
        } catch (error) {
            console.error('[LeaderboardAPI] Fetch error:', error);
            return { success: false, error: error.message, leaderboard: [] };
        }
    }
};

export default leaderboardAPI;

