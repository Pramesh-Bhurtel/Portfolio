/**
 * Selects the first element matching the given CSS selector.
 * @param {string} selector - CSS selector string
 * @param {Document|Element} [parent=document] - Root element to search within
 * @returns {Element|null} The first matching element, or null if not found
 */
export function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/**
 * Selects all elements matching the given CSS selector, returned as an array.
 * @param {string} selector - CSS selector string
 * @param {Document|Element} [parent=document] - Root element to search within
 * @returns {Element[]} Array of matching elements (may be empty)
 */
export function $$(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

/**
 * Adds an event listener to an element, with a null-safety guard.
 * @param {EventTarget|null} element - Target element; silently no-ops if null
 * @param {string} event - Event type (e.g. 'click', 'scroll')
 * @param {EventListenerOrEventListenerObject} handler - Event handler function
 * @param {AddEventListenerOptions|boolean} [options={}] - Listener options
 * @returns {void}
 */
export function on(element, event, handler, options = {}) {
  if (!element) return;
  element.addEventListener(event, handler, options);
}

/**
 * Removes an event listener from an element, with a null-safety guard.
 * @param {EventTarget|null} element - Target element; silently no-ops if null
 * @param {string} event - Event type (e.g. 'click', 'scroll')
 * @param {EventListenerOrEventListenerObject} handler - Event handler function to remove
 * @param {EventListenerOptions|boolean} [options={}] - Listener options
 * @returns {void}
 */
export function off(element, event, handler, options = {}) {
  if (!element) return;
  element.removeEventListener(event, handler, options);
}

/**
 * Returns whether the user has requested reduced motion via the OS/browser preference.
 * @returns {boolean} True if `prefers-reduced-motion: reduce` is active
 */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Reads a Vite environment variable by key, returning a fallback if absent.
 * @param {string} key - Environment variable name (e.g. 'VITE_EMAILJS_SERVICE_ID')
 * @param {string} [fallback=''] - Value to return when the variable is not defined
 * @returns {string} The environment variable value, or the fallback string
 */
export function getEnvVar(key, fallback = '') {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key];
  }
  return fallback;
}

/**
 * Smoothly scrolls to a DOM element, accounting for a fixed-header offset.
 * @param {string|Element} element - CSS selector string or a DOM element to scroll to
 * @param {number} [offset=0] - Pixel offset subtracted from the scroll position (e.g. navbar height)
 * @returns {void}
 */
export function smoothScrollTo(element, offset = 0) {
  const target = typeof element === 'string' 
    ? document.querySelector(element) 
    : element;
  
  if (!target) return;
  
  const position = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: position, behavior: 'smooth' });
}

/**
 * Returns a debounced version of the given function.
 * The returned function delays execution until `delay` ms have elapsed
 * since the last invocation, cancelling any pending call in between.
 * @template {(...args: any[]) => any} T
 * @param {T} fn - Function to debounce
 * @param {number} [delay=300] - Delay in milliseconds
 * @returns {(...args: Parameters<T>) => void} Debounced wrapper function
 */
export function debounce(fn, delay = 300) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Returns a throttled version of the given function.
 * The returned function executes at most once per `limit` ms window,
 * ignoring additional calls within that interval.
 * @template {(...args: any[]) => any} T
 * @param {T} fn - Function to throttle
 * @param {number} [limit=100] - Minimum interval in milliseconds between calls
 * @returns {(...args: Parameters<T>) => void} Throttled wrapper function
 */
export function throttle(fn, limit = 100) {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}
