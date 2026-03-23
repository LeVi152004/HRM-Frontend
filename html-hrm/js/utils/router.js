/**
 * Simple Hash-based SPA Router
 */

const Router = {
  routes: {},
  currentRoute: null,
  contentElement: null,

  /**
   * Initialize router
   * @param {string} contentSelector - Selector for content container
   */
  init(contentSelector = '#content') {
    this.contentElement = document.querySelector(contentSelector);
    
    // Listen for hash changes
    window.addEventListener('hashchange', () => this.navigate());
    
    // Handle initial route
    this.navigate();
  },

  /**
   * Register a route
   * @param {string} path - Route path (e.g., '/info', '/accounts')
   * @param {Function|Object} handler - Handler function or config object
   */
  register(path, handler) {
    this.routes[path] = handler;
  },

  /**
   * Register multiple routes
   * @param {Object} routes - Routes object { path: handler }
   */
  registerAll(routes) {
    Object.entries(routes).forEach(([path, handler]) => {
      this.register(path, handler);
    });
  },

  /**
   * Navigate to current hash or default route
   */
  async navigate() {
    const hash = window.location.hash.slice(1) || '/info';
    const [path, queryString] = hash.split('?');
    
    // Parse query parameters
    const params = new URLSearchParams(queryString);
    const query = Object.fromEntries(params.entries());

    // Find matching route
    const route = this.findRoute(path);
    
    if (route) {
      this.currentRoute = path;
      
      try {
        if (typeof route.handler === 'function') {
          await route.handler({ path, params: route.params, query });
        } else if (route.handler.template) {
          await this.loadTemplate(route.handler.template, route.handler.init);
        }
      } catch (error) {
        console.error('Route error:', error);
        this.show404();
      }
    } else {
      this.show404();
    }
  },

  /**
   * Find matching route with parameters
   * @param {string} path 
   * @returns {Object|null}
   */
  findRoute(path) {
    // Exact match first
    if (this.routes[path]) {
      return { handler: this.routes[path], params: {} };
    }

    // Check for parameterized routes
    for (const [routePath, handler] of Object.entries(this.routes)) {
      const params = this.matchRoute(routePath, path);
      if (params) {
        return { handler, params };
      }
    }

    return null;
  },

  /**
   * Match route with parameters
   * @param {string} routePath - Route pattern (e.g., '/user/:id')
   * @param {string} actualPath - Actual path
   * @returns {Object|null} - Parameters or null
   */
  matchRoute(routePath, actualPath) {
    const routeParts = routePath.split('/');
    const actualParts = actualPath.split('/');

    if (routeParts.length !== actualParts.length) {
      return null;
    }

    const params = {};

    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(':')) {
        // Parameter
        params[routeParts[i].slice(1)] = actualParts[i];
      } else if (routeParts[i] !== actualParts[i]) {
        // Mismatch
        return null;
      }
    }

    return params;
  },

  /**
   * Load HTML template into content area
   * @param {string} templatePath 
   * @param {Function} initFunction 
   */
  async loadTemplate(templatePath, initFunction) {
    if (!this.contentElement) return;

    try {
      // Show loading
      Loading.show();

      const response = await fetch(templatePath);
      if (!response.ok) throw new Error('Template not found');
      
      const html = await response.text();
      this.contentElement.innerHTML = html;

      // Run init function if provided
      if (typeof initFunction === 'function') {
        await initFunction();
      }
    } catch (error) {
      console.error('Error loading template:', error);
      this.contentElement.innerHTML = '<div class="error">Không thể tải trang</div>';
    } finally {
      Loading.hide();
    }
  },

  /**
   * Programmatically navigate to a route
   * @param {string} path 
   */
  go(path) {
    window.location.hash = path;
  },

  /**
   * Show 404 page
   */
  show404() {
    if (this.contentElement) {
      this.contentElement.innerHTML = `
        <div class="page-container flex-center" style="min-height: 50vh;">
          <div class="text-center">
            <h1 style="font-size: 4rem; color: var(--theme-text-tertiary);">404</h1>
            <p style="color: var(--theme-text-secondary);">Trang không tồn tại</p>
            <a href="#/info" class="btn btn-primary" style="margin-top: 1rem;">Về trang chủ</a>
          </div>
        </div>
      `;
    }
  }
};
