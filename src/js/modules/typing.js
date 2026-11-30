import { $, prefersReducedMotion } from './dom.js';
import { Config } from './config.js';

/** @type {number} Index of the phrase currently being typed. */
let currentPhraseIndex = 0;
/** @type {number} Index of the character currently being typed within the current phrase. */
let currentCharIndex = 0;
/** @type {boolean} Whether the effect is currently deleting (rather than typing). */
let isDeleting = false;
/** @type {number|null} Pending setTimeout identifier for the next tick. */
let typeInterval = null;
/** @type {boolean} Whether the document is visible (effect pauses when hidden). */
let isVisible = true;

/**
 * @description Initializes the hero-section typing effect, cycling through
 * the phrases in `Config.phrases` with type/delete timing from `Config`.
 * Under `prefers-reduced-motion`, the first phrase is rendered statically
 * and the blinking cursor is hidden. Pauses while the tab is hidden.
 * @returns {void}
 */
export function initTypingEffect() {
  const typingText = $('#typing-text');
  if (!typingText) return;

  if (prefersReducedMotion()) {
    typingText.textContent = Config.phrases[0];
    const cursor = $('.cursor');
    if (cursor) cursor.style.display = 'none';
    return;
  }

  function typeEffect() {
    if (!isVisible) return; // Pause if not visible
    
    const currentPhrase = Config.phrases[currentPhraseIndex];
    let currentSpeed = Config.typingSpeed;

    if (isDeleting) {
      typingText.textContent = currentPhrase.substring(0, currentCharIndex - 1);
      currentCharIndex--;
      currentSpeed = Config.deletingSpeed;
    } else {
      typingText.textContent = currentPhrase.substring(0, currentCharIndex + 1);
      currentCharIndex++;
    }

    if (!isDeleting && currentCharIndex === currentPhrase.length) {
      isDeleting = true;
      currentSpeed = Config.pauseBeforeDelete;
    } else if (isDeleting && currentCharIndex === 0) {
      isDeleting = false;
      currentPhraseIndex = (currentPhraseIndex + 1) % Config.phrases.length;
      currentSpeed = Config.pauseBeforeNext;
    }

    if (typeInterval) clearTimeout(typeInterval);
    typeInterval = setTimeout(typeEffect, currentSpeed);
  }

  const handleVisibilityChange = () => {
    isVisible = !document.hidden;
    if (isVisible) {
      if (typeInterval) clearTimeout(typeInterval);
      typeInterval = setTimeout(typeEffect, Config.typingSpeed);
    } else {
      if (typeInterval) clearTimeout(typeInterval);
    }
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);

  typeEffect();
}

