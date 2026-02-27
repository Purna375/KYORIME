/**
 * Competition API Client
 * Handles all competition-related API calls
 */

import { apiClient } from './apiClient';

export const competitionAPI = {
  /**
   * Get all competitions with optional filters
   */
  async getCompetitions(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.type) params.append('type', filters.type);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.offset) params.append('offset', filters.offset);

    const queryString = params.toString();
    return await apiClient.get(`/competitions${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get competition by ID
   */
  async getCompetitionById(id) {
    return await apiClient.get(`/competitions/${id}`);
  },

  /**
   * Register for a competition
   */
  async registerForCompetition(competitionId) {
    return await apiClient.post(`/competitions/${competitionId}/register`);
  },

  /**
   * Cancel registration
   */
  async cancelRegistration(competitionId, reason = '') {
    return await apiClient.delete(`/competitions/${competitionId}/register`, {
      body: JSON.stringify({ reason })
    });
  },

  /**
   * Get user's registrations
   */
  async getMyRegistrations() {
    return await apiClient.get('/competitions/my-registrations');
  },

  /**
   * Check if user is registered for a competition
   */
  async checkRegistrationStatus(competitionId) {
    return await apiClient.get(`/competitions/${competitionId}/registration-status`);
  },

  /**
   * Submit competition answers
   */
  async submitCompetition(competitionId, answers, timeTaken) {
    return await apiClient.post(`/competitions/${competitionId}/submit`, {
      answers,
      timeTaken
    });
  },

  /**
   * Get user notifications
   */
  async getNotifications(unreadOnly = false, limit = 20) {
    return await apiClient.get(`/notifications?unreadOnly=${unreadOnly}&limit=${limit}`);
  },

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(notificationId) {
    return await apiClient.patch(`/notifications/${notificationId}/read`);
  },

  /**
   * Mark all notifications as read
   */
  async markAllNotificationsAsRead() {
    return await apiClient.patch('/notifications/read-all');
  },

  // ===================================================================
  // ADMIN ENDPOINTS
  // ===================================================================

  /**
   * Get registrations for a competition (Admin)
   */
  async getCompetitionRegistrations(competitionId, filters = {}) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    if (filters.limit) params.append('limit', filters.limit);
    if (filters.offset) params.append('offset', filters.offset);

    const queryString = params.toString();
    return await apiClient.get(`/competitions/${competitionId}/admin/registrations${queryString ? `?${queryString}` : ''}`);
  },

  // ===================================================================
  // PHASE 2: ADMIN TOOLS
  // ===================================================================

  /**
   * Create announcement for competition (Admin)
   */
  async createAnnouncement(competitionId, data) {
    return await apiClient.post(`/competitions/${competitionId}/announcements`, data);
  },

  /**
   * Get announcements for competition
   */
  async getAnnouncements(competitionId) {
    return await apiClient.get(`/competitions/${competitionId}/announcements`);
  },

  /**
   * Delete announcement (Admin)
   */
  async deleteAnnouncement(competitionId, announcementId) {
    return await apiClient.delete(`/competitions/${competitionId}/announcements/${announcementId}`);
  },

  /**
   * Broadcast notification to all participants (Admin)
   */
  async broadcastNotification(competitionId, data) {
    return await apiClient.post(`/competitions/${competitionId}/broadcast`, data);
  },

  /**
   * Update registration status (Admin)
   */
  async updateRegistrationStatus(competitionId, registrationId, data) {
    return await apiClient.patch(`/competitions/${competitionId}/registrations/${registrationId}/status`, data);
  },

  /**
   * Submit competition results (Admin)
   */
  async submitResults(competitionId, results) {
    return await apiClient.post(`/competitions/${competitionId}/results`, { results });
  },

  /**
   * Get competition leaderboard
   */
  async getLeaderboard(competitionId, limit = 100) {
    return await apiClient.get(`/competitions/${competitionId}/leaderboard?limit=${limit}`);
  }
};

export default competitionAPI;
