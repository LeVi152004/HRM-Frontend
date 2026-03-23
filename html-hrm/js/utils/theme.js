/**
 * Theme Management Utility
 */

const Theme = {
  STORAGE_KEY: 'hrm-theme',
  DARK_CLASS: 'dark-mode',

  /**
   * Initialize theme from storage or system preference
   */
  init() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEY);
    
    if (savedTheme) {
      this.setTheme(savedTheme);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this.setTheme(prefersDark ? 'dark' : 'light');
    }

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(this.STORAGE_KEY)) {
        this.setTheme(e.matches ? 'dark' : 'light');
      }
    });
  },

  /**
   * Set theme
   * @param {string} theme - 'light' or 'dark'
   */
  setTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.classList.add(this.DARK_CLASS);
    } else {
      document.documentElement.classList.remove(this.DARK_CLASS);
    }
    localStorage.setItem(this.STORAGE_KEY, theme);
  },

  /**
   * Toggle theme
   * @returns {string} - New theme
   */
  toggle() {
    const isDark = this.isDark();
    const newTheme = isDark ? 'light' : 'dark';
    this.setTheme(newTheme);
    return newTheme;
  },

  /**
   * Check if current theme is dark
   * @returns {boolean}
   */
  isDark() {
    return document.documentElement.classList.contains(this.DARK_CLASS);
  },

  /**
   * Get current theme
   * @returns {string} - 'light' or 'dark'
   */
  current() {
    return this.isDark() ? 'dark' : 'light';
  }
};

// Initialize theme on load
document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
});
