import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const distDir = join(process.cwd(), 'dist');
const indexPath = join(distDir, 'index.html');

describe('P5 — HTML Structure (Semantic correctness)', () => {
  let html;

  beforeAll(() => {
    if (!existsSync(indexPath)) {
      console.warn('dist/index.html not found — run npm run build first');
      return;
    }
    html = readFileSync(indexPath, 'utf-8');
  });

  it('contains exactly one <h1> element', () => {
    if (!html) return;
    const h1Matches = html.match(/<h1[\s>]/gi) || [];
    expect(h1Matches.length).toBe(1);
  });

  it('heading levels do not skip (h1 → h2 → h3 only)', () => {
    if (!html) return;
    // Extract all heading tags in order
    const headings = [...html.matchAll(/<(h[1-6])[\s>]/gi)].map(m => parseInt(m[1].slice(1)));
    // Verify we don't jump from h1 to h3 (skipping h2), etc.
    for (let i = 1; i < headings.length; i++) {
      const diff = headings[i] - headings[i - 1];
      expect(diff).toBeLessThanOrEqual(1); // Can only go down one level at a time, or go back up
    }
  });

  it('all form inputs have associated labels', () => {
    if (!html) return;
    // Find all input/textarea ids in the contact form (excluding hidden inputs)
    const inputMatches = [...html.matchAll(/(?:<input|<textarea)([^>]*?)>/gi)];
    for (const match of inputMatches) {
      const attrs = match[1];
      // Skip hidden inputs
      if (/type=["']hidden["']/i.test(attrs)) continue;
      // Extract id
      const idMatch = attrs.match(/\bid="([^"]+)"/);
      if (!idMatch) continue;
      const id = idMatch[1];
      expect(html, `Missing label for="${id}"`).toContain(`for="${id}"`);
    }
  });

  it('contains nav landmark with aria-label', () => {
    if (!html) return;
    expect(html).toMatch(/aria-label="Main navigation"/i);
  });

  it('contains main landmark', () => {
    if (!html) return;
    expect(html).toMatch(/<main[\s>]/i);
  });

  it('contains footer landmark', () => {
    if (!html) return;
    expect(html).toMatch(/<footer[\s>]/i);
  });

  it('all sections have aria-labelledby', () => {
    if (!html) return;
    const sections = [...html.matchAll(/<section[^>]+>/gi)].map(m => m[0]);
    for (const section of sections) {
      // The hero, about, projects, contact sections should all have aria-labelledby
      if (section.includes('id="home"') || section.includes('id="about"') ||
          section.includes('id="projects"') || section.includes('id="contact"')) {
        expect(section).toContain('aria-labelledby');
      }
    }
  });
});

describe('P6 — Dist Asset Integrity', () => {
  it('dist/index.html exists', () => {
    expect(existsSync(indexPath)).toBe(true);
  });

  it('dist/404.html exists', () => {
    expect(existsSync(join(distDir, '404.html'))).toBe(true);
  });

  it('dist/assets/Pramesh-Bhurtel-Resume.pdf exists', () => {
    expect(existsSync(join(distDir, 'assets', 'Pramesh-Bhurtel-Resume.pdf'))).toBe(true);
  });

  it('dist/manifest.json exists', () => {
    expect(existsSync(join(distDir, 'manifest.json'))).toBe(true);
  });

  it('dist/sitemap.xml exists', () => {
    expect(existsSync(join(distDir, 'sitemap.xml'))).toBe(true);
  });

  it('dist/robots.txt exists', () => {
    expect(existsSync(join(distDir, 'robots.txt'))).toBe(true);
  });

  it('dist/_headers exists', () => {
    expect(existsSync(join(distDir, '_headers'))).toBe(true);
  });

  it('dist/_redirects exists', () => {
    expect(existsSync(join(distDir, '_redirects'))).toBe(true);
  });

  it('all CSS/JS assets referenced in dist/index.html exist in dist/', () => {
    if (!existsSync(indexPath)) return;
    const html = readFileSync(indexPath, 'utf-8');
    // Extract local asset hrefs (not http:// or //)
    const assetRefs = [
      ...[...html.matchAll(/href="(\/assets\/[^"]+)"/gi)].map(m => m[1]),
      ...[...html.matchAll(/src="(\/assets\/[^"]+)"/gi)].map(m => m[1]),
    ];
    for (const ref of assetRefs) {
      const filePath = join(distDir, ref.replace(/^\//, ''));
      expect(existsSync(filePath), `Missing: ${ref}`).toBe(true);
    }
  });
});
