import { $, on } from './dom.js';
import { showSuccess, showError } from './toast.js';
import { Config } from './config.js';
import { contact } from '../../data/content.js';

let emailjsLoadPromise = null;

// ---------------------------------------------------------------------------
// Pure validator functions (exported for unit testing — P4)
// ---------------------------------------------------------------------------

/**
 * Checks whether a value is a non-empty, non-whitespace string.
 * Exported for unit testing (P4).
 * @param {string} value
 * @returns {boolean}
 */
export function isNonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Checks whether a string matches the basic email pattern [^\s@]+@[^\s@]+\.[^\s@]+
 * Exported for unit testing (P4).
 * @param {string} value
 * @returns {boolean}
 */
export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// ---------------------------------------------------------------------------
// Inline field error helpers (exported for testability)
// ---------------------------------------------------------------------------

/**
 * Displays an inline field error message and marks the input as invalid.
 * Uses textContent only — no innerHTML with dynamic data.
 * @param {HTMLElement} input - the form field element
 * @returns {void}
 */
export function showFieldError(input) {
  input.setAttribute('aria-invalid', 'true');
  input.classList.add('error');
  const errorSpan = input.parentElement
    ? input.parentElement.querySelector('.error-message')
    : null;
  if (errorSpan) {
    errorSpan.classList.add('visible');
  }
}

/**
 * Clears an inline field error.
 * @param {HTMLElement} input
 * @returns {void}
 */
export function clearFieldError(input) {
  input.removeAttribute('aria-invalid');
  input.classList.remove('error');
  const errorSpan = input.parentElement
    ? input.parentElement.querySelector('.error-message')
    : null;
  if (errorSpan) {
    errorSpan.classList.remove('visible');
  }
}

// ---------------------------------------------------------------------------
// Internal form helpers
// ---------------------------------------------------------------------------

/**
 * Validates a single form field, calling showFieldError / clearFieldError accordingly.
 * @param {HTMLInputElement|HTMLTextAreaElement} input
 * @returns {boolean}
 */
function validateField(input) {
  const value = input.value.trim();
  let isValid = true;

  if (input.required && !isNonEmpty(input.value)) {
    isValid = false;
  }

  if (input.type === 'email' && value) {
    if (!isValidEmail(value)) {
      isValid = false;
    }
  }

  if (!isValid) {
    showFieldError(input);
  } else {
    clearFieldError(input);
  }

  return isValid;
}

/**
 * Validates all required fields in a form.
 * @param {HTMLFormElement} form
 * @returns {boolean}
 */
function validateForm(form) {
  const inputs = form.querySelectorAll('[required]');
  let isValid = true;

  inputs.forEach(input => {
    if (!validateField(input)) {
      isValid = false;
    }
  });

  return isValid;
}

// ---------------------------------------------------------------------------
// EmailJS dynamic loading
// ---------------------------------------------------------------------------

/**
 * Dynamically loads the EmailJS browser SDK and initialises it with the
 * configured public key. The promise is cached so the script is only
 * inserted once.
 * @returns {Promise<void>}
 */
function loadEmailJS() {
  if (emailjsLoadPromise) return emailjsLoadPromise;

  if (typeof emailjs !== 'undefined') {
    if (typeof emailjs.init === 'function') {
      emailjs.init(Config.emailjs.publicKey);
    }
    emailjsLoadPromise = Promise.resolve();
    return emailjsLoadPromise;
  }

  emailjsLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
    script.onload = () => {
      if (typeof emailjs.init === 'function') {
        emailjs.init(Config.emailjs.publicKey);
      }
      resolve();
    };
    script.onerror = () => {
      emailjsLoadPromise = null;
      showError(`Email service blocked by browser or network. Please email ${contact.email} directly.`);
      reject(new Error('Failed to load EmailJS'));
    };
    document.head.appendChild(script);
  });

  return emailjsLoadPromise;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Initializes the contact form: validation, EmailJS submission, error handling.
 * Shows error toast with fallback email (contact.email) when EmailJS fails.
 * @returns {void}
 */
export async function initContactForm() {
  const form = $('#contact-form');
  if (!form) return;

  const submitBtn = form.querySelector('button[type="submit"]');

  // Pre-load but don't block
  loadEmailJS();

  on(form, 'submit', async (e) => {
    e.preventDefault();

    if (submitBtn.disabled) return; // Prevent duplicate submissions

    const originalText = submitBtn.textContent;

    if (!validateForm(form)) {
      showError('Please fill in all required fields correctly.', 3000);
      // Move focus to first invalid field for keyboard users
      const firstError = form.querySelector('[aria-invalid="true"]');
      if (firstError) firstError.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.textContent = 'Preparing...';

    try {
      await loadEmailJS(); // Ensure it's loaded before trying to send

      if (typeof emailjs !== 'undefined') {
        submitBtn.textContent = 'Sending...';
        await emailjs.sendForm(
          Config.emailjs.serviceId,
          Config.emailjs.templateId,
          form
        );
        showSuccess('Message sent successfully! I will get back to you soon.', 4000);
        form.reset();
        // Clear valid states after reset
        const inputs = form.querySelectorAll('input, textarea');
        inputs.forEach(input => clearFieldError(input));
      } else {
        showError(
          `Email service is blocked or unavailable. Please email directly at ${contact.email}`,
          5000
        );
      }
    } catch (error) {
      console.error('EmailJS Error:', error);
      showError(
        `Failed to send message. Please email directly at ${contact.email}`,
        5000
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('loading');
      submitBtn.textContent = originalText;
    }
  });

  const inputs = form.querySelectorAll('input, textarea');
  inputs.forEach(input => {
    on(input, 'blur', () => validateField(input));
    on(input, 'input', () => clearFieldError(input));
  });
}
