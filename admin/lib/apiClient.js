const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api';

/**
 * Make authenticated API request to backend for Admin Panel
 * Automatically includes admin JWT token from localStorage
 */
export const apiClient = {
  async get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  },

  async post(endpoint, data, options = {}) {
    const isFormData = data instanceof FormData;

    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: isFormData ? data : JSON.stringify(data),
      isFormData,
    });
  },

  async put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async patch(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  },

  async request(endpoint, options = {}) {
    // Get admin token from localStorage
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;

    const headers = {};

    // Only add Content-Type for non-FormData requests
    if (!options.isFormData) {
      headers['Content-Type'] = 'application/json';
      // Include custom headers for non-FormData
      if (options.headers) {
        Object.assign(headers, options.headers);
      }
    }
    // For FormData, don't include any Content-Type - browser will set it with boundary

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Handle query parameters
    let url = `${API_URL}${endpoint}`;
    if (options.params) {
      const queryString = new URLSearchParams(options.params).toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }

    try {
      const response = await fetch(url, {
        cache: 'no-store',
        ...options,
        headers,
      });

      let data;
      try {
        data = await response.json();
      } catch (e) {
        // If response isn't JSON, create error object
        data = { error: `Server error: ${response.statusText}` };
      }

      if (!response.ok) {
        if (!options.suppressErrorLog) {
          console.error('API Error Response:', {
            status: response.status,
            statusText: response.statusText,
            data
          });
        }

        // Handle unauthorized - redirect to login
        if (response.status === 401 && typeof window !== 'undefined') {
          localStorage.removeItem('adminToken');
          window.location.href = '/login';
        }

        if (options.throwOnError === false) {
          return data;
        }

        throw new Error(data.error || data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },
};

export default apiClient;
