/**
 * Alert/Toast Component
 * Display notifications to users
 */

const Alert = {
  container: null,
  queue: [],

  /**
   * Create alert container if not exists
   */
  _createContainer() {
    if (this.container) return;

    this.container = document.createElement('div');
    this.container.id = 'alert-container';
    this.container.className = 'alert-container';
    document.body.appendChild(this.container);
  },

  /**
   * Show an alert
   * @param {string} message - Alert message
   * @param {string} type - 'success', 'error', 'warning', 'info'
   * @param {number} duration - Duration in ms (default: 3000)
   */
  show(message, type = 'info', duration = CONFIG.ALERT_TIMEOUT || 3000) {
    this._createContainer();

    const alert = document.createElement('div');
    alert.className = `alert-item alert-${type}`;
    
    const icon = this._getIcon(type);
    
    alert.innerHTML = `
      <div class="alert-icon">${icon}</div>
      <div class="alert-content">
        <p class="alert-message">${message}</p>
      </div>
      <button class="alert-close" onclick="this.parentElement.remove()">
        &times;
      </button>
    `;

    this.container.appendChild(alert);

    // Trigger animation
    setTimeout(() => alert.classList.add('show'), 10);

    // Auto remove
    if (duration > 0) {
      setTimeout(() => {
        this._remove(alert);
      }, duration);
    }

    return alert;
  },

  /**
   * Get icon SVG based on type
   * @param {string} type 
   * @returns {string}
   */
  _getIcon(type) {
    const icons = {
      success: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>`,
      error: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>`,
      warning: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
        <line x1="12" y1="9" x2="12" y2="13"></line>
        <line x1="12" y1="17" x2="12.01" y2="17"></line>
      </svg>`,
      info: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>`
    };
    return icons[type] || icons.info;
  },

  /**
   * Remove alert with animation
   * @param {HTMLElement} alert 
   */
  _remove(alert) {
    if (!alert || !alert.parentElement) return;
    
    alert.classList.remove('show');
    alert.classList.add('hide');
    
    setTimeout(() => {
      if (alert.parentElement) {
        alert.remove();
      }
    }, 300);
  },

  // Convenience methods
  success(message, duration) {
    return this.show(message, 'success', duration);
  },

  error(message, duration) {
    return this.show(message, 'error', duration);
  },

  warning(message, duration) {
    return this.show(message, 'warning', duration);
  },

  info(message, duration) {
    return this.show(message, 'info', duration);
  },

  /**
   * Clear all alerts
   */
  clearAll() {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
};
