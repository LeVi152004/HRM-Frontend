/**
 * Cookie Utilities
 */

const Cookie = {
  /**
   * Set a cookie
   * @param {string} name - Cookie name
   * @param {string} value - Cookie value
   * @param {Object} options - Options (path, expires, secure, etc.)
   */
  set(name, value, options = {}) {
    const { path = '/', expires, secure, sameSite = 'Lax' } = options;
    
    let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
    
    if (path) {
      cookieString += `; path=${path}`;
    }
    
    if (expires) {
      if (expires instanceof Date) {
        cookieString += `; expires=${expires.toUTCString()}`;
      } else if (typeof expires === 'number') {
        const date = new Date();
        date.setTime(date.getTime() + expires * 24 * 60 * 60 * 1000);
        cookieString += `; expires=${date.toUTCString()}`;
      }
    }
    
    if (secure) {
      cookieString += '; secure';
    }
    
    if (sameSite) {
      cookieString += `; samesite=${sameSite}`;
    }
    
    document.cookie = cookieString;
  },

  /**
   * Get a cookie by name
   * @param {string} name - Cookie name
   * @returns {string|null} - Cookie value or null
   */
  get(name) {
    const match = document.cookie.match(new RegExp('(^| )' + encodeURIComponent(name) + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
  },

  /**
   * Delete a cookie
   * @param {string} name - Cookie name
   * @param {string} path - Cookie path
   */
  delete(name, path = '/') {
    document.cookie = `${encodeURIComponent(name)}=; path=${path}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  },

  /**
   * Check if a cookie exists
   * @param {string} name - Cookie name
   * @returns {boolean}
   */
  exists(name) {
    return this.get(name) !== null;
  },

  /**
   * Clear all cookies
   */
  clearAll() {
    const cookies = document.cookie.split(';');
    cookies.forEach(cookie => {
      const name = cookie.split('=')[0].trim();
      this.delete(name);
    });
  }
};
