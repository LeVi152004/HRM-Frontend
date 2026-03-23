/**
 * Authentication Utilities
 */

const Auth = {
  /**
   * Decode JWT token payload (without verification)
   * @param {string} token - JWT token
   * @returns {Object|null} - Decoded payload or null
   */
  decodeToken(token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error('Error decoding token:', e);
      return null;
    }
  },

  /**
   * Get roles from token
   * @param {string} token - JWT token
   * @returns {string[]} - Array of roles
   */
  getRolesFromToken(token) {
    const payload = this.decodeToken(token);
    return payload?.roles || [];
  },

  /**
   * Get user info from token
   * @param {string} token - JWT token
   * @returns {Object|null} - User info
   */
  getUserFromToken(token) {
    const payload = this.decodeToken(token);
    if (!payload) return null;
    
    return {
      sub: payload.sub,
      roles: payload.roles || [],
      exp: payload.exp,
      iat: payload.iat
    };
  },

  /**
   * Check if token is expired
   * @param {string} token - JWT token
   * @returns {boolean}
   */
  isTokenExpired(token) {
    const payload = this.decodeToken(token);
    if (!payload || !payload.exp) return true;
    
    const now = Math.floor(Date.now() / 1000);
    return payload.exp < now;
  },

  /**
   * Check if user is logged in
   * @returns {boolean}
   */
  isLoggedIn() {
    const token = Cookie.get(CONFIG.COOKIES.ACCESS_TOKEN);
    return token && !this.isTokenExpired(token);
  },

  /**
   * Get current user's role
   * @returns {string|null}
   */
  getCurrentRole() {
    const token = Cookie.get(CONFIG.COOKIES.ACCESS_TOKEN);
    if (!token) return null;
    
    const roles = this.getRolesFromToken(token);
    return roles[0] || null;
  },

  /**
   * Check if user has a specific role
   * @param {string} role - Role to check
   * @returns {boolean}
   */
  hasRole(role) {
    const token = Cookie.get(CONFIG.COOKIES.ACCESS_TOKEN);
    if (!token) return false;
    
    const roles = this.getRolesFromToken(token);
    return roles.includes(role);
  },

  /**
   * Redirect to login if not authenticated
   */
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = CONFIG.ROUTES.LOGIN;
      return false;
    }
    return true;
  },

  /**
   * Logout user
   */
  logout() {
    Cookie.delete(CONFIG.COOKIES.ACCESS_TOKEN);
    Cookie.delete(CONFIG.COOKIES.REFRESH_TOKEN);
    Cookie.delete(CONFIG.COOKIES.ROLE);
    window.location.href = CONFIG.ROUTES.LOGIN;
  },

  /**
   * Save tokens after login
   * @param {string} accessToken 
   * @param {string} refreshToken 
   */
  saveTokens(accessToken, refreshToken) {
    Cookie.set(CONFIG.COOKIES.ACCESS_TOKEN, accessToken, { path: '/' });
    Cookie.set(CONFIG.COOKIES.REFRESH_TOKEN, refreshToken, { path: '/' });
    
    const roles = this.getRolesFromToken(accessToken);
    if (roles[0]) {
      Cookie.set(CONFIG.COOKIES.ROLE, roles[0], { path: '/' });
    }
  }
};
