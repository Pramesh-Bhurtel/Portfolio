/**
 * P3 — Link Integrity Integration Test
 *
 * Validates: Requirements 7.8, 11.4
 *
 * Design note: Automated live HTTP checks against external URLs are CI-deferrable
 * (network timeouts, rate-limiting, false 404s). Instead this suite:
 *   1. Checks every #anchor href resolves to an element id present in the page.
 *   2. Checks all external URLs are present and syntactically valid.
 *   3. Checks local asset hrefs (e.g. the CV link) exist in dist/.
 *   4. Documents external URLs for manual / CI verification.
 *
 * Property 3: All links in production output return non-error HTTP status.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const distDir = join(process.cwd(), 'dist');
const indexPath = join(distDir, 'index.html');

describe('P3 — Link Integrity', () => {
  let html;

  beforeAll(() => {
    if (!existsSync(indexPath)) {
      console.warn('dist/index.html not found — run npm run build first');
      return;
    }
    html = readFileSync(indexPath, 'utf-8');
  });

  it('dist/index.html exists', () => {
    expect(existsSync(indexPath)).toBe(true);
  });

  it('all internal anchor links (#hash) point to existing element IDs', () => {
    if (!html) return;
    // Extract all href="#..." values
    const anchorLinks = [...html.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
    // Extract all id="..." values present in the page
    const pageIds = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

    for (const anchor of anchorLinks) {
      expect(pageIds.has(anchor), `Internal anchor #${anchor} has no matching id in page`).toBe(true);
    }
  });

  it('no empty href attributes', () => {
    if (!html) return;
    const emptyHrefs = [...html.matchAll(/href="(\s*)"/g)];
    expect(emptyHrefs.length).toBe(0);
  });

  it('no javascript: href values (XSS risk)', () => {
    if (!html) return;
    expect(html).not.toMatch(/href\s*=\s*["']javascript:/i);
  });

  it('CV download link points to existing file in dist/', () => {
    if (!html) return;
    // The CV link is an <a> with href containing Resume.pdf
    const cvMatch = html.match(/href="([^"]*Pramesh-Bhurtel-Resume\.pdf[^"]*)"/);
    expect(cvMatch).not.toBeNull();
    if (cvMatch) {
      // The href may be /assets/... or assets/... — normalise to a relative path
      const href = cvMatch[1];
      const relPath = href.replace(/^\//, '');
      expect(
        existsSync(join(distDir, relPath)),
        `CV file not found at dist/${relPath}`,
      ).toBe(true);
    }
  });

  it('all external links have rel="noopener noreferrer" (security)', () => {
    if (!html) return;
    // Find all <a target="_blank"> tags
    const blankLinks = [...html.matchAll(/<a\s[^>]*target="_blank"[^>]*>/gi)].map(m => m[0]);
    for (const link of blankLinks) {
      expect(
        link,
        `Link missing rel="noopener noreferrer": ${link.slice(0, 100)}`,
      ).toContain('noopener noreferrer');
    }
  });

  it('all external links use HTTPS (not HTTP)', () => {
    if (!html) return;
    // Check no href starts with http:// (should be https://)
    const insecureLinks = [...html.matchAll(/href="http:\/\/[^"]+"/gi)];
    expect(insecureLinks.length, 'Found non-HTTPS external links').toBe(0);
  });

  it('key external URLs are present in HTML', () => {
    if (!html) return;
    // These are the known external URLs — verify they are present in the built HTML.
    // For manual / CI live verification run: curl -I <url> and assert HTTP < 400.
    const expectedUrls = [
      'https://www.facebook.com/pramesh.bhurtel.12',
      'https://www.instagram.com/pramesh_bhurtel/',
      'https://github.com/Pramesh-Bhurtel',
      'https://www.linkedin.com/in/prameshbhurtel/',
      'https://www.facebook.com/gorkhas.spirit',
      'https://www.instagram.com/gorkhas.spirit',
      'https://www.tiktok.com/@gorkhas.spirit',
      'https://pramesh-bhurtel.github.io/ViperHarmonics/',
      'https://pramesh-bhurtel.github.io/fire-ninja/',
    ];
    for (const url of expectedUrls) {
      expect(html, `Expected URL not found: ${url}`).toContain(url);
    }
  });

  it('no bare # href values (placeholder links)', () => {
    if (!html) return;
    // href="#" alone (not followed by an id like #home) is a placeholder
    // Allow href="#" only on the site logo which intentionally scrolls to top
    const bareAnchors = [...html.matchAll(/href="#"(?!\w)/g)];
    // The logo uses href="#" deliberately — one occurrence is acceptable
    expect(
      bareAnchors.length,
      `Found ${bareAnchors.length} bare href="#" — only the logo should use this`,
    ).toBeLessThanOrEqual(1);
  });
});
