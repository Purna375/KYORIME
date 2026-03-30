const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://kyorime.vercel.app/api';

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

/**
 * Make authenticated API request to backend
 * Automatically includes backend JWT token
 * Auto-refreshes token on expiration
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

  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  },

  async request(endpoint, options = {}) {
    const token = localStorage.getItem('backend_token');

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
        // Handle token expiration - auto refresh and retry
        if (response.status === 401 && 
            (data.error === 'Token expired' || data.message === 'Token expired') &&
            endpoint !== '/auth/refresh') {
          
          if (isRefreshing) {
            // Wait for the refresh to complete
            return new Promise((resolve, reject) => {
              failedQueue.push({ resolve, reject });
            }).then(newToken => {
              options._retry = true;
              return this.request(endpoint, options);
            }).catch(err => {
              throw err;
            });
          }
          
          isRefreshing = true;
          
          try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (!refreshToken) {
              throw new Error('No refresh token available');
            }
            
            // Call refresh endpoint
            const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ refreshToken }),
            });
            
            if (!refreshResponse.ok) {
              throw new Error('Token refresh failed');
            }
            
            const refreshData = await refreshResponse.json();
            
            // Update tokens
            localStorage.setItem('backend_token', refreshData.data.accessToken);
            localStorage.setItem('refresh_token', refreshData.data.refreshToken);
            
            processQueue(null, refreshData.data.accessToken);
            isRefreshing = false;
            
            // Retry original request with new token
            options._retry = true;
            return this.request(endpoint, options);
            
          } catch (refreshError) {
            processQueue(refreshError, null);
            isRefreshing = false;
            
            // Clear tokens and redirect to login
            localStorage.removeItem('backend_token');
            localStorage.removeItem('refresh_token');
            
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
            
            throw new Error('Session expired. Please login again.');
          }
        }
        
        if (!options.suppressErrorLog) {
          console.error('API Error Response:', {
            status: response.status,
            statusText: response.statusText,
            data
          });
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

