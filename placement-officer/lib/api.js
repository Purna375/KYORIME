const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app';

/**
 * API client for placement officer portal
 */
class ApiClient {
  getHeaders() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('officerToken') : null;
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = this.getHeaders();

    try {
      console.log(`[API] ${options.method || 'GET'} ${endpoint}`);
      
      const response = await fetch(url, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      if (response.status === 401) {
        console.error('[API] Unauthorized - Token invalid or expired');
        if (typeof window !== 'undefined') {
          localStorage.removeItem('officerToken');
          localStorage.removeItem('officerUser');
          window.location.href = '/login';
        }
        throw new Error('Unauthorized');
      }

      const data = await response.json();
      
      if (!response.ok) {
        console.error('[API] Error:', data.message || 'API request failed');
        throw new Error(data.message || 'API request failed');
      }

      console.log(`[API] Success: ${endpoint}`, data);
      return data;
    } catch (error) {
      if (error.message === 'Failed to fetch') {
        console.error('[API] Network Error - Cannot connect to backend server at', API_BASE_URL);
        throw new Error('Cannot connect to server. Please ensure backend is running on ' + API_BASE_URL);
      }
      throw error;
    }
  }

  // Authentication
  async login(email, password) {
    return this.request('/api/placement-officer/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  // Dashboard stats
  async getDashboardStats() {
    return this.request('/api/placement-officer/dashboard/stats');
  }

  // Students
  async getStudents(filters) {
    const params = new URLSearchParams(filters);
    return this.request(`/api/placement-officer/students?${params}`);
  }

  async getStudentDetails(id) {
    return this.request(`/api/placement-officer/students/${id}`);
  }

  // Analytics
  async getAnalytics() {
    return this.request('/api/placement-officer/analytics');
  }

  // Reports
  async generateReport(type, filters) {
    return this.request('/api/placement-officer/reports/generate', {
      method: 'POST',
      body: JSON.stringify({ type, filters }),
    });
  }

  async getReportHistory(limit = 10) {
    return this.request(`/api/placement-officer/reports/history?limit=${limit}`);
  }

  async getReportDetails(reportId) {
    return this.request(`/api/placement-officer/reports/${reportId}`);
  }

  async exportStudents(filters) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('officerToken') : '';
    const params = new URLSearchParams(filters);
    const url = `${API_BASE_URL}/api/placement-officer/students/export?${params}`;
    
    window.open(url + `&token=${token}`, '_blank');
  }

  // Announcements
  async getAnnouncements() {
    return this.request('/api/placement-officer/announcements');
  }

  async createAnnouncement(data) {
    return this.request('/api/placement-officer/announcements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Profile
  async getProfile() {
    return this.request('/api/placement-officer/profile');
  }

  async updateProfile(data) {
    return this.request('/api/placement-officer/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(oldPassword, newPassword) {
    return this.request('/api/placement-officer/profile/password', {
      method: 'PUT',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  }

  // Health check
  async healthCheck() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      return response.ok;
    } catch (error) {
      return false;
    }
  }

  // Debug info
  getDebugInfo() {
    return {
      apiUrl: API_BASE_URL,
      hasToken: !!localStorage.getItem('officerToken'),
      hasUser: !!localStorage.getItem('officerUser'),
      user: JSON.parse(localStorage.getItem('officerUser') || '{}')
    };
  }
}

export const api = new ApiClient();
