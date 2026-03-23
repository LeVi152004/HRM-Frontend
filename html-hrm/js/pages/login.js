/**
 * Login Page Handler
 */

const LoginPage = {
  elements: {
    username: null,
    password: null,
    alertBox: null,
    alertText: null,
    alertIcon: null,
    alertMessage: null
  },

  /**
   * Initialize the page
   */
  init() {
    // Check if already logged in
    if (Auth.isLoggedIn()) {
      window.location.href = CONFIG.DEFAULT_REDIRECT;
      return;
    }

    // Get DOM elements
    this.elements.username = document.getElementById('username');
    this.elements.password = document.getElementById('password');
    this.elements.alertBox = document.getElementById('alert-box');
    this.elements.alertText = document.getElementById('alert-text');
    this.elements.alertIcon = document.getElementById('alert-icon');
    this.elements.alertMessage = document.getElementById('alert-message');

    // Add enter key listeners
    this.elements.username.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') this.login();
    });

    this.elements.password.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') this.login();
    });

    // Focus username field
    this.elements.username.focus();
  },

  /**
   * Show alert message
   * @param {string} message 
   * @param {boolean} isSuccess 
   */
  showAlert(message, isSuccess = true) {
    const { alertBox, alertText, alertIcon, alertMessage } = this.elements;
    
    alertText.textContent = message;
    alertIcon.textContent = isSuccess ? 'check_circle' : 'error';
    alertMessage.className = isSuccess ? 'alert alert-success' : 'alert alert-error';
    alertBox.classList.remove('hidden');

    // Auto hide after 3 seconds
    setTimeout(() => {
      this.hideAlert();
    }, CONFIG.ALERT_TIMEOUT);
  },

  /**
   * Hide alert message
   */
  hideAlert() {
    this.elements.alertBox.classList.add('hidden');
  },

  /**
   * Handle login
   */
  async login() {
    const username = this.elements.username.value.trim();
    const password = this.elements.password.value;

    // Validate
    if (!username) {
      this.showAlert('Vui long nhap ten dang nhap', false);
      this.elements.username.focus();
      return;
    }

    if (!password) {
      this.showAlert('Vui long nhap mat khau', false);
      this.elements.password.focus();
      return;
    }

    try {
      Loading.show();

      const response = await API.post('/login', { 
        username, 
        password 
      });

      if (response.ok && response.data) {
        const { token, refreshToken } = response.data;
        
        // Save tokens
        Auth.saveTokens(token, refreshToken);
        
        this.showAlert('Dang nhap thanh cong', true);

        // Redirect after short delay
        setTimeout(() => {
          window.location.href = CONFIG.DEFAULT_REDIRECT;
        }, 500);
      } else {
        this.showAlert(response.data?.message || 'Tai khoan hoac mat khau sai', false);
      }
    } catch (error) {
      console.error('Login error:', error);
      this.showAlert('Tai khoan mat khau sai', false);
    } finally {
      Loading.hide();
    }
  },

  /**
   * Navigate to forgot password page
   */
  forgotPassword() {
    window.location.href = CONFIG.ROUTES.FORGOT_PASSWORD;
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  LoginPage.init();
});
