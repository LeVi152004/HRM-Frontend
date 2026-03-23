/**
 * API Service with Interceptors
 */

const API = {
  // Track refresh token state
  _isRefreshing: false,
  _refreshPromise: null,

  /**
   * Make an API request
   * @param {string} method - HTTP method
   * @param {string} endpoint - API endpoint
   * @param {Object|null} data - Request body
   * @param {Object} options - Additional options
   * @returns {Promise<Object>}
   */
  async request(method, endpoint, data = null, options = {}) {
    const url = CONFIG.API_URL + endpoint;
    const token = Cookie.get(CONFIG.COOKIES.ACCESS_TOKEN);
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const fetchOptions = {
      method,
      headers,
      credentials: 'include',
      ...options
    };

    if (data && method !== 'GET') {
      fetchOptions.body = JSON.stringify(data);
    }

    try {
      const response = await fetch(url, fetchOptions);
      
      // Check for token errors
      if (this._isTokenError(response)) {
        // Try to refresh token
        const refreshed = await this._handleTokenRefresh();
        if (refreshed) {
          // Retry original request with new token
          return this.request(method, endpoint, data, options);
        } else {
          // Refresh failed, redirect to login
          Auth.logout();
          throw new Error('Session expired. Please login again.');
        }
      }

      // Parse response
      const contentType = response.headers.get('content-type');
      let result;
      
      if (contentType && contentType.includes('application/json')) {
        result = await response.json();
      } else {
        result = await response.text();
      }

      // Return response with status
      return {
        ok: response.ok,
        status: response.status,
        data: result
      };
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  /**
   * Check if response is a token error
   * @param {Response} response 
   * @returns {boolean}
   */
  _isTokenError(response) {
    return response.status === 401 || response.status === 403;
  },

  /**
   * Handle token refresh
   * @returns {Promise<boolean>}
   */
  async _handleTokenRefresh() {
    // Prevent multiple simultaneous refresh attempts
    if (this._isRefreshing) {
      return this._refreshPromise;
    }

    const refreshToken = Cookie.get(CONFIG.COOKIES.REFRESH_TOKEN);
    if (!refreshToken) {
      return false;
    }

    this._isRefreshing = true;
    this._refreshPromise = this._refreshToken(refreshToken);

    try {
      const result = await this._refreshPromise;
      return result;
    } finally {
      this._isRefreshing = false;
      this._refreshPromise = null;
    }
  },

  /**
   * Refresh access token
   * @param {string} refreshToken 
   * @returns {Promise<boolean>}
   */
  async _refreshToken(refreshToken) {
    try {
      const response = await fetch(CONFIG.API_URL + '/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ refreshToken })
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();
      
      if (data.token && data.refreshToken) {
        Auth.saveTokens(data.token, data.refreshToken);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  },

  // Convenience methods
  get(endpoint, options = {}) {
    return this.request('GET', endpoint, null, options);
  },

  post(endpoint, data, options = {}) {
    return this.request('POST', endpoint, data, options);
  },

  put(endpoint, data, options = {}) {
    return this.request('PUT', endpoint, data, options);
  },

  patch(endpoint, data, options = {}) {
    return this.request('PATCH', endpoint, data, options);
  },

  delete(endpoint, options = {}) {
    return this.request('DELETE', endpoint, null, options);
  }
};
