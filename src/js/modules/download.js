import { $, on } from './dom.js';
import { showSuccess } from './toast.js';

/**
 * @description Initializes the CV download button (`#download-cv-btn`).
 * On click, shows the `#download-overlay` for 700 ms, then programmatically
 * clicks the hidden `#cv-download-link` to trigger the browser's native file
 * download, shows a success toast, and hides the overlay after 900 ms.
 * Duplicate clicks are ignored while a download flow is in progress.
 * @returns {void}
 */
export function initDownload() {
  const btn = $('#download-cv-btn');
  const link = $('#cv-download-link');
  const overlay = $('#download-overlay');

  if (!btn || !link || !overlay) return;

  const startDownloadFlow = async () => {
    if (btn.disabled) return;
    
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');

    await new Promise(resolve => setTimeout(resolve, 700));
    link.click();
    showSuccess('CV downloaded successfully!');
    
    await new Promise(resolve => setTimeout(resolve, 900));
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
  };

  on(btn, 'click', (e) => {
    e.preventDefault();
    startDownloadFlow();
  });

}
