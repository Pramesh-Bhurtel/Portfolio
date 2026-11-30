import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { JSDOM } from 'jsdom';

const distDir = join(process.cwd(), 'dist');

describe('E2E Journeys — HTML Structure Tests', () => {
  let dom, document, html404;

  beforeAll(() => {
    if (!existsSync(join(distDir, 'index.html'))) {
      console.warn('dist/index.html not found — run npm run build first');
      return;
    }
    const html = readFileSync(join(distDir, 'index.html'), 'utf-8');
    dom = new JSDOM(html, { url: 'https://prameshbhurtel.com.np' });
    document = dom.window.document;

    if (existsSync(join(distDir, '404.html'))) {
      html404 = readFileSync(join(distDir, '404.html'), 'utf-8');
    }
  });

  describe('Navigation journey', () => {
    it('nav contains links to all 4 sections', () => {
      if (!document) return;
      const navLinks = document.querySelectorAll('.nav-menu a, nav a');
      const hrefs = [...navLinks].map(a => a.getAttribute('href'));
      expect(hrefs.some(h => h === '#home' || h === '#' || h === null)).toBe(true);
      expect(hrefs.some(h => h === '#about')).toBe(true);
      expect(hrefs.some(h => h === '#projects')).toBe(true);
      expect(hrefs.some(h => h === '#contact')).toBe(true);
    });

    it('all nav link targets exist as sections on the page', () => {
      if (!document) return;
      const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
      for (const link of navLinks) {
        const targetId = link.getAttribute('href').slice(1);
        if (!targetId) continue; // Skip bare # links
        const target = document.getElementById(targetId);
        expect(target, `No element with id="${targetId}" found`).not.toBeNull();
      }
    });
  });

  describe('CV download journey', () => {
    it('CV download link exists in the page', () => {
      if (!document) return;
      // The page has a hidden <a id="cv-download-link"> with the PDF path
      // and a visible button that triggers it programmatically.
      const byId = document.getElementById('cv-download-link');
      const byPdfHref = document.querySelectorAll('a[href*="Pramesh-Bhurtel-Resume.pdf"]');
      // At least one of these should be present
      const found = byId !== null || byPdfHref.length > 0;
      expect(found).toBe(true);
    });

    it('CV file exists in dist/assets/', () => {
      expect(existsSync(join(distDir, 'assets', 'Pramesh-Bhurtel-Resume.pdf'))).toBe(true);
    });
  });

  describe('Contact form journey', () => {
    it('contact form exists with all required fields', () => {
      if (!document) return;
      const form = document.querySelector('#contact-form');
      expect(form).not.toBeNull();

      expect(document.getElementById('name')).not.toBeNull();
      expect(document.getElementById('email')).not.toBeNull();
      expect(document.getElementById('subject')).not.toBeNull();
      expect(document.getElementById('message')).not.toBeNull();
    });

    it('form submit button exists', () => {
      if (!document) return;
      const btn = document.querySelector('#contact-form button[type="submit"]');
      expect(btn).not.toBeNull();
    });

    it('all required fields have aria-required="true"', () => {
      if (!document) return;
      const required = document.querySelectorAll('#contact-form [required]');
      expect(required.length).toBeGreaterThan(0);
      for (const field of required) {
        expect(field.getAttribute('aria-required')).toBe('true');
      }
    });
  });

  describe('404 page journey', () => {
    it('404.html exists in dist/', () => {
      expect(existsSync(join(distDir, '404.html'))).toBe(true);
    });

    it('404 page has a link back to home', () => {
      if (!html404) return;
      expect(html404).toMatch(/href="\/"|href="\.\/"|href="#"/);
    });

    it('404 page has meaningful content (not blank)', () => {
      if (!html404) return;
      expect(html404.length).toBeGreaterThan(500);
      // Should contain "404" or "not found" text
      expect(html404.toLowerCase()).toMatch(/404|not found|page not found/);
    });
  });

  describe('Social links', () => {
    it('all social links open in new tab with noopener noreferrer', () => {
      if (!document) return;
      const socialLinks = document.querySelectorAll('.social-link[href]');
      expect(socialLinks.length).toBeGreaterThan(0);
      for (const link of socialLinks) {
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toContain('noopener noreferrer');
      }
    });
  });
});
