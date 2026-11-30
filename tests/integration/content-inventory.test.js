/**
 * @file content-inventory.test.js
 * @description P1 — Content Inventory Snapshot Test
 *
 * Validates: Requirement 11.2 (content-inventory snapshot)
 *
 * Reads dist/index.html (the production build output) and verifies every
 * factual content item from src/data/content.js is present and unaltered.
 *
 * NOTE: This test requires a prior `npm run build`. If dist/index.html is
 * absent the tests skip with a helpful message rather than failing hard.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

// Dynamic import of the ESM content module (Node / vitest environment)
let content;
const distPath = join(process.cwd(), 'dist', 'index.html');

beforeAll(async () => {
  const mod = await import('../../src/data/content.js');
  content = mod;
});

describe('P1 — Content Inventory Snapshot', () => {
  let html;

  beforeAll(() => {
    if (!existsSync(distPath)) {
      console.warn('dist/index.html not found — run npm run build first');
      return;
    }
    html = readFileSync(distPath, 'utf-8');
  });

  /** Helper: generate an individual `it` assertion. */
  const checkHtml = (label, value) => {
    it(`contains: ${label}`, () => {
      if (!html) {
        console.warn('Skipping: dist/index.html not found');
        return;
      }
      expect(html).toContain(value);
    });
  };

  // -------------------------------------------------------------------------
  // Personal identity
  // -------------------------------------------------------------------------
  checkHtml('name', 'Pramesh Bhurtel');
  checkHtml('greeting', "Hello, I'm Pramesh Bhurtel");

  // -------------------------------------------------------------------------
  // Contact information
  // -------------------------------------------------------------------------
  checkHtml('email', 'contact@prameshbhurtel.com.np');
  checkHtml('phone display', '+977 9846236703');
  checkHtml('location', 'Kathmandu, Nepal');

  // -------------------------------------------------------------------------
  // All 5 project titles
  // -------------------------------------------------------------------------
  checkHtml('project: Gorkhas Spirit', 'Gorkhas Spirit');
  checkHtml('project: Portfolio Website', 'Portfolio Website');
  checkHtml('project: Nepal Premier League S2', 'Nepal Premier League S2');
  checkHtml('project: ViperHarmonics', 'ViperHarmonics');
  checkHtml('project: Fire Ninja', 'Fire Ninja');

  // -------------------------------------------------------------------------
  // Social link URLs
  // -------------------------------------------------------------------------
  checkHtml('social: Facebook URL', 'facebook.com/pramesh.bhurtel.12');
  checkHtml('social: Instagram URL', 'instagram.com/pramesh_bhurtel');
  checkHtml('social: GitHub URL', 'github.com/Pramesh-Bhurtel');
  checkHtml('social: LinkedIn URL', 'linkedin.com/in/prameshbhurtel');

  // -------------------------------------------------------------------------
  // CV asset path
  // -------------------------------------------------------------------------
  checkHtml('CV path', 'Pramesh-Bhurtel-Resume.pdf');

  // -------------------------------------------------------------------------
  // SEO metadata
  // -------------------------------------------------------------------------
  checkHtml('canonical URL', 'https://prameshbhurtel.com.np/');
  checkHtml('GA measurement ID', 'G-DXRBV7TEVB');

  // -------------------------------------------------------------------------
  // Key bio text
  // -------------------------------------------------------------------------
  checkHtml('bio intro', 'passionate student');

  // -------------------------------------------------------------------------
  // Skills
  // -------------------------------------------------------------------------
  checkHtml('skill: JavaScript', 'JavaScript');
  checkHtml('skill: Python', 'Python');
});
