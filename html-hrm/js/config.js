/**
 * Configuration file for HRM Application
 */

const CONFIG = {
  // API Base URL
  API_URL: 'https://hrm.erpmini.cloud',
  
  // Cookie Names
  COOKIES: {
    ACCESS_TOKEN: 'access_token',
    REFRESH_TOKEN: 'refreshToken',
    ROLE: 'role'
  },
  
  // Routes
  ROUTES: {
    LOGIN: 'login.html',
    HOME: 'home.html',
    FORGOT_PASSWORD: 'forgot-password.html'
  },
  
  // Default redirect after login
  DEFAULT_REDIRECT: 'home.html#/info',
  
  // Alert timeout (ms)
  ALERT_TIMEOUT: 3000,
  
  // Roles
  ROLES: {
    ADMIN: 'Admin',
    HR: 'HR',
    MANAGER: 'Manager',
    EMPLOYEE: 'Employee'
  }
};

// Freeze config to prevent modifications
Object.freeze(CONFIG);
Object.freeze(CONFIG.COOKIES);
Object.freeze(CONFIG.ROUTES);
Object.freeze(CONFIG.ROLES);
