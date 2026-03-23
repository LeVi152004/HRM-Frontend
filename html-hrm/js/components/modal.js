/**
 * Modal Component
 * Generic modal system
 */

const Modal = {
  activeModals: [],

  /**
   * Open a modal
   * @param {Object} options - Modal options
   * @returns {Object} - Modal instance with close method
   */
  open(options = {}) {
    const {
      title = '',
      content = '',
      size = 'medium', // 'small', 'medium', 'large', 'full'
      closable = true,
      footer = null,
      onClose = null,
      className = ''
    } = options;

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = `modal-overlay ${className}`;
    
    overlay.innerHTML = `
      <div class="modal-container modal-${size}">
        ${title ? `
          <div class="modal-header">
            <h3 class="modal-title">${title}</h3>
            ${closable ? `
              <button class="modal-close" type="button">
                <span class="material-symbols-outlined">close</span>
              </button>
            ` : ''}
          </div>
        ` : ''}
        <div class="modal-body">
          ${content}
        </div>
        ${footer ? `
          <div class="modal-footer">
            ${footer}
          </div>
        ` : ''}
      </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    // Trigger animation
    setTimeout(() => overlay.classList.add('show'), 10);

    // Close function
    const close = () => {
      overlay.classList.remove('show');
      setTimeout(() => {
        overlay.remove();
        this.activeModals = this.activeModals.filter(m => m.overlay !== overlay);
        
        if (this.activeModals.length === 0) {
          document.body.style.overflow = '';
        }
        
        if (onClose) onClose();
      }, 300);
    };

    // Event listeners
    if (closable) {
      const closeBtn = overlay.querySelector('.modal-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', close);
      }

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close();
      });
    }

    // Store modal reference
    const modal = {
      overlay,
      close,
      setContent: (html) => {
        const body = overlay.querySelector('.modal-body');
        if (body) body.innerHTML = html;
      },
      setFooter: (html) => {
        let footer = overlay.querySelector('.modal-footer');
        if (!footer) {
          footer = document.createElement('div');
          footer.className = 'modal-footer';
          overlay.querySelector('.modal-container').appendChild(footer);
        }
        footer.innerHTML = html;
      }
    };

    this.activeModals.push(modal);

    // Close on Escape
    const handleEscape = (e) => {
      if (e.key === 'Escape' && closable) {
        close();
        document.removeEventListener('keydown', handleEscape);
      }
    };
    document.addEventListener('keydown', handleEscape);

    return modal;
  },

  /**
   * Close all open modals
   */
  closeAll() {
    this.activeModals.forEach(modal => modal.close());
  },

  /**
   * Close the topmost modal
   */
  closeLast() {
    if (this.activeModals.length > 0) {
      this.activeModals[this.activeModals.length - 1].close();
    }
  },

  /**
   * Open a modal with form content
   * @param {Object} options 
   * @returns {Object}
   */
  form(options = {}) {
    const {
      title,
      fields = [],
      submitText = 'Lưu',
      cancelText = 'Hủy',
      onSubmit,
      size = 'medium'
    } = options;

    let formHtml = '<form class="modal-form">';
    
    fields.forEach(field => {
      formHtml += `
        <div class="input-group">
          <label for="${field.name}">${field.label}${field.required ? ' <span class="required">*</span>' : ''}</label>
          ${this._renderField(field)}
        </div>
      `;
    });
    
    formHtml += '</form>';

    const footerHtml = `
      <button type="button" class="btn btn-outline modal-cancel">${cancelText}</button>
      <button type="button" class="btn btn-primary modal-submit">${submitText}</button>
    `;

    const modal = this.open({
      title,
      content: formHtml,
      footer: footerHtml,
      size
    });

    // Handle form submission
    const form = modal.overlay.querySelector('.modal-form');
    const submitBtn = modal.overlay.querySelector('.modal-submit');
    const cancelBtn = modal.overlay.querySelector('.modal-cancel');

    submitBtn.addEventListener('click', async () => {
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      
      if (onSubmit) {
        const result = await onSubmit(data, modal);
        if (result !== false) {
          modal.close();
        }
      } else {
        modal.close();
      }
    });

    cancelBtn.addEventListener('click', () => modal.close());

    return modal;
  },

  /**
   * Render form field
   * @param {Object} field 
   * @returns {string}
   */
  _renderField(field) {
    const { type = 'text', name, placeholder = '', required, value = '', options = [] } = field;

    switch (type) {
      case 'textarea':
        return `<textarea name="${name}" placeholder="${placeholder}" ${required ? 'required' : ''} rows="4">${value}</textarea>`;
      
      case 'select':
        return `
          <select name="${name}" ${required ? 'required' : ''}>
            ${options.map(opt => `<option value="${opt.value}" ${opt.value === value ? 'selected' : ''}>${opt.label}</option>`).join('')}
          </select>
        `;
      
      default:
        return `<input type="${type}" name="${name}" placeholder="${placeholder}" value="${value}" ${required ? 'required' : ''}>`;
    }
  }
};
