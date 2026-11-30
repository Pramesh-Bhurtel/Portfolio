/** @type {HTMLElement|null} The toast container element, lazily created on first use. */
let container = null;

/**
 * Creates and appends the toast container element to the document body if it
 * does not already exist. Called automatically by {@link showToast} on first use.
 * @returns {void}
 */
export function initToast() {
  if (container) return;
  
  container = document.createElement('div');
  container.className = 'toast-container';
  container.setAttribute('role', 'alert');
  container.setAttribute('aria-live', 'polite');
  document.body.appendChild(container);
}

/** Static inline SVG icon strings keyed by toast type. All are static literals — no user data. */
const icons = {
  success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
  error: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
  info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
};

/**
 * Displays a toast notification with the given message, type, and duration.
 * Enforces a stack limit of 3 toasts — the oldest is removed when exceeded.
 * The message text is set via `textContent`; icon SVGs are static literals.
 * @param {string} message - The notification text shown to the user
 * @param {'info'|'success'|'error'} [type='info'] - Visual style of the toast
 * @param {number} [duration=3000] - Milliseconds before the toast auto-removes
 * @returns {void}
 */
export function showToast(message, type = 'info', duration = 3000) {
  if (!container) initToast();
  
  // Stacking limit: remove oldest if > 3
  while (container.children.length >= 3) {
    container.removeChild(container.firstChild);
  }
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  // Static SVG icon injected via innerHTML — content is a fully hardcoded literal, no user data.
  if (icons[type]) {
    const iconWrapper = document.createElement('span');
    iconWrapper.className = 'toast-icon';
    iconWrapper.innerHTML = icons[type]; // safe: static SVG literal, no user data
    toast.appendChild(iconWrapper);
  }

  // Message text inserted via textContent to prevent XSS from any future dynamic caller.
  const msgSpan = document.createElement('span');
  msgSpan.textContent = message;
  toast.appendChild(msgSpan);
  
  // CSS expects seconds for animation-delay
  toast.style.setProperty('--toast-duration', `${(duration / 1000).toFixed(2)}s`);
  
  container.appendChild(toast);
  
  setTimeout(() => {
    if (toast.parentNode === container) {
      toast.remove();
    }
  }, duration + 300);
}

/**
 * Displays a success toast notification.
 * @param {string} message - The success message text
 * @param {number} [duration=3000] - Milliseconds before the toast auto-removes
 * @returns {void}
 */
export function showSuccess(message, duration = 3000) {
  showToast(message, 'success', duration);
}

/**
 * Displays an error toast notification.
 * @param {string} message - The error message text
 * @param {number} [duration=3000] - Milliseconds before the toast auto-removes
 * @returns {void}
 */
export function showError(message, duration = 3000) {
  showToast(message, 'error', duration);
}
