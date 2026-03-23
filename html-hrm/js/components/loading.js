/**
 * Loading Component
 * Global loading overlay
 */

const Loading = {
  element: null,

  /**
   * Create loading element if not exists
   */
  _createElement() {
    if (this.element) return;

    this.element = document.createElement('div');
    this.element.id = 'loading-overlay';
    this.element.className = 'loading-backdrop hidden';
    this.element.innerHTML = `
      <div class="spinner"></div>
    `;
    document.body.appendChild(this.element);
  },

  /**
   * Show loading overlay
   */
  show() {
    this._createElement();
    this.element.classList.remove('hidden');
  },

  /**
   * Hide loading overlay
   */
  hide() {
    if (this.element) {
      this.element.classList.add('hidden');
    }
  },

  /**
   * Check if loading is visible
   * @returns {boolean}
   */
  isVisible() {
    return this.element && !this.element.classList.contains('hidden');
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  Loading._createElement();
});
