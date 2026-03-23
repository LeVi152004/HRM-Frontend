/**
 * Confirm Dialog Component
 * Modal confirmation dialogs
 */

const Confirm = {
  /**
   * Show confirmation dialog
   * @param {Object} options - Dialog options
   * @returns {Promise<boolean>} - User's choice
   */
  show(options = {}) {
    const {
      title = 'Xác nhận',
      message = 'Bạn có chắc chắn muốn thực hiện hành động này?',
      confirmText = 'Xác nhận',
      cancelText = 'Hủy',
      type = 'warning' // 'warning', 'danger', 'info'
    } = options;

    return new Promise((resolve) => {
      // Create overlay
      const overlay = document.createElement('div');
      overlay.className = 'confirm-overlay';
      
      // Get icon based on type
      const icon = this._getIcon(type);
      
      overlay.innerHTML = `
        <div class="confirm-modal">
          <div class="confirm-icon confirm-icon-${type}">
            ${icon}
          </div>
          <h3 class="confirm-title">${title}</h3>
          <p class="confirm-message">${message}</p>
          <div class="confirm-actions">
            <button class="btn btn-outline confirm-cancel">${cancelText}</button>
            <button class="btn ${type === 'danger' ? 'btn-danger' : 'btn-primary'} confirm-ok">${confirmText}</button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      // Trigger animation
      setTimeout(() => overlay.classList.add('show'), 10);

      // Handle clicks
      const confirmBtn = overlay.querySelector('.confirm-ok');
      const cancelBtn = overlay.querySelector('.confirm-cancel');

      const close = (result) => {
        overlay.classList.remove('show');
        setTimeout(() => overlay.remove(), 300);
        resolve(result);
      };

      confirmBtn.addEventListener('click', () => close(true));
      cancelBtn.addEventListener('click', () => close(false));
      
      // Close on overlay click
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close(false);
      });

      // Close on Escape
      const handleEscape = (e) => {
        if (e.key === 'Escape') {
          close(false);
          document.removeEventListener('keydown', handleEscape);
        }
      };
      document.addEventListener('keydown', handleEscape);
    });
  },

  /**
   * Get icon SVG based on type
   * @param {string} type 
   * @returns {string}
   */
  _getIcon(type) {
    const icons = {
      warning: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
        <line x1="12" y1="9" x2="12" y2="13"></line>
        <line x1="12" y1="17" x2="12.01" y2="17"></line>
      </svg>`,
      danger: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="15" y1="9" x2="9" y2="15"></line>
        <line x1="9" y1="9" x2="15" y2="15"></line>
      </svg>`,
      info: `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
      </svg>`
    };
    return icons[type] || icons.warning;
  },

  // Convenience methods
  warning(message, title = 'Cảnh báo') {
    return this.show({ title, message, type: 'warning' });
  },

  danger(message, title = 'Xác nhận xóa') {
    return this.show({ 
      title, 
      message, 
      type: 'danger',
      confirmText: 'Xóa',
      cancelText: 'Hủy'
    });
  },

  info(message, title = 'Thông báo') {
    return this.show({ title, message, type: 'info' });
  }
};
