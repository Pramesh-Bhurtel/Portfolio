import { typing, contact } from '../../data/content.js';

/**
 * @typedef {Object} EmailJsConfig
 * @property {string} serviceId  - EmailJS service ID, injected from VITE_EMAILJS_SERVICE_ID
 * @property {string} templateId - EmailJS template ID, injected from VITE_EMAILJS_TEMPLATE_ID
 * @property {string} publicKey  - EmailJS public key, injected from VITE_EMAILJS_PUBLIC_KEY
 */

/**
 * Application configuration derived from environment variables and content data.
 * Typing speed/phrase values come from `src/data/content.js` (single source of truth).
 * EmailJS credentials are injected by Vite at build time from `.env` variables — no literal
 * credentials appear in this file.
 *
 * @type {{
 *   typingSpeed:        number,
 *   deletingSpeed:      number,
 *   pauseBeforeDelete:  number,
 *   pauseBeforeNext:    number,
 *   headerOffset:       number,
 *   phrases:            string[],
 *   emailjs:            EmailJsConfig,
 *   fallbackEmail:      string
 * }}
 */
export const Config = {
  /** @type {number} Milliseconds per character while typing */
  typingSpeed: typing.speed,

  /** @type {number} Milliseconds per character while deleting */
  deletingSpeed: typing.deletingSpeed,

  /** @type {number} Milliseconds to pause after the full phrase is displayed */
  pauseBeforeDelete: typing.pauseBeforeDelete,

  /** @type {number} Milliseconds to pause before typing the next phrase */
  pauseBeforeNext: typing.pauseBeforeNext,

  /** @type {number} Pixel offset from the top of the viewport for smooth-scroll anchor targets */
  headerOffset: 80,

  /** @type {string[]} Phrases cycled by the hero typing animation */
  phrases: typing.phrases,

  /** @type {EmailJsConfig} EmailJS service credentials — resolved from env vars at build time */
  emailjs: {
    serviceId:  import.meta.env.VITE_EMAILJS_SERVICE_ID  ?? '',
    templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '',
    publicKey:  import.meta.env.VITE_EMAILJS_PUBLIC_KEY  ?? '',
  },

  /** @type {string} Fallback contact email shown when EmailJS submission fails */
  fallbackEmail: contact.email,
};

// Warn in development when any required EmailJS env variable is missing.
// In production, Vite replaces import.meta.env.VITE_* at build time, so this
// block is tree-shaken and never reaches the browser.
if (import.meta.env.DEV) {
  const missing = [
    ['VITE_EMAILJS_SERVICE_ID',  Config.emailjs.serviceId],
    ['VITE_EMAILJS_TEMPLATE_ID', Config.emailjs.templateId],
    ['VITE_EMAILJS_PUBLIC_KEY',  Config.emailjs.publicKey],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    console.warn(
      '[config] Missing required environment variable(s): ' + missing.join(', ') + '. ' +
      'Create a .env file with these values (see .env.example) before testing the contact form.'
    );
  }
}
