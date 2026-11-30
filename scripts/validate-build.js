'use strict';

/**
 * scripts/validate-build.js
 *
 * Post-build validation script for the Portfolio production build.
 * Validates the contents of `dist/` to ensure all required files are present,
 * local asset references in HTML resolve to real files, content strings are
 * preserved, and no debug artifacts remain.
 *
 * Usage: node scripts/validate-build.js
 * Exit code 0 — all required checks passed
 * Exit code 1 — one or more required checks failed
 *
 * Validates: Requirements 11.8, 12.1
 */

const fs   = require('fs');
const path = require('path');

// ─── Helpers ─────────────────────────────────────────────────────────────────

const DIST = path.resolve(__dirname, '..', 'dist');

/**
 * Resolve a path relative to dist/.
 * @param {string} filePath
 * @returns {string}
 */
function distPath(filePath) {
  // Strip leading slash so path.join works correctly on Windows.
  const cleaned = filePath.replace(/^\//, '');
  return path.join(DIST, cleaned);
}

/**
 * Check whether a file exists.
 * @param {string} absPath
 * @returns {boolean}
 */
function fileExists(absPath) {
  try {
    return fs.statSync(absPath).isFile();
  } catch {
    return false;
  }
}

/** @param {string} label */
function pass(label) {
  console.log(`  \u2713 ${label}`);
}

/** @param {string} label */
function fail(label) {
  console.error(`  \u2717 ${label}`);
}

/** @param {string} label */
function warn(label) {
  console.warn(`  \u26a0  ${label}`);
}

// ─── Step 1 — Required root files ─────────────────────────────────────────────

console.log('\n[1] Checking required root files in dist/...');

/** Files that must exist in every production build. */
const REQUIRED_FILES = [
  'index.html',
  '404.html',
  'manifest.json',
  'sitemap.xml',
  'robots.txt',
  'assets/Pramesh-Bhurtel-Resume.pdf',
];

let missingFiles = 0;
let totalFilesChecked = REQUIRED_FILES.length;

for (const rel of REQUIRED_FILES) {
  const abs = distPath(rel);
  if (fileExists(abs)) {
    pass(rel);
  } else {
    fail(`MISSING: ${rel}`);
    missingFiles++;
  }
}

// ─── Step 2 — Asset references in dist/index.html ─────────────────────────────

console.log('\n[2] Checking local asset references extracted from dist/index.html...');

const indexHtmlPath = distPath('index.html');
let htmlAssetsMissing = 0;
let htmlAssetsChecked = 0;

if (!fileExists(indexHtmlPath)) {
  fail('dist/index.html not found — cannot extract asset references');
  htmlAssetsMissing++;
} else {
  const html = fs.readFileSync(indexHtmlPath, 'utf8');

  /**
   * Collect all local (relative, non-data:, non-https://) asset paths referenced
   * in the HTML.  We use simple regex / string scanning — no HTML parser needed.
   *
   * Vite hashes asset filenames in the build output so we extract them
   * dynamically from the HTML rather than looking for predictable names.
   *
   * @type {Set<string>}
   */
  const localRefs = new Set();

  // ── <link rel="stylesheet" href="..."> ──────────────────────────────────
  const cssLinkRe = /<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = cssLinkRe.exec(html)) !== null) {
    const href = m[1];
    if (!href.startsWith('http') && !href.startsWith('//') && !href.startsWith('data:')) {
      localRefs.add(href.replace(/^\//, ''));
    }
  }
  // Also match href-before-rel ordering
  const cssLinkRe2 = /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']stylesheet["'][^>]*>/gi;
  while ((m = cssLinkRe2.exec(html)) !== null) {
    const href = m[1];
    if (!href.startsWith('http') && !href.startsWith('//') && !href.startsWith('data:')) {
      localRefs.add(href.replace(/^\//, ''));
    }
  }

  // ── <script src="..."> ──────────────────────────────────────────────────
  const scriptRe = /<script[^>]+src=["']([^"']+)["'][^>]*>/gi;
  while ((m = scriptRe.exec(html)) !== null) {
    const src = m[1];
    if (!src.startsWith('http') && !src.startsWith('//') && !src.startsWith('data:')) {
      localRefs.add(src.replace(/^\//, ''));
    }
  }

  // ── <img src="..."> ─────────────────────────────────────────────────────
  const imgSrcRe = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  while ((m = imgSrcRe.exec(html)) !== null) {
    const src = m[1];
    if (!src.startsWith('http') && !src.startsWith('//') && !src.startsWith('data:')) {
      localRefs.add(src.replace(/^\//, ''));
    }
  }

  // ── <source srcset="..."> ────────────────────────────────────────────────
  // srcset contains comma-separated "url [descriptor]" pairs.
  const sourceSrcsetRe = /<source[^>]+srcset=["']([^"']+)["'][^>]*>/gi;
  while ((m = sourceSrcsetRe.exec(html)) !== null) {
    const srcset = m[1];
    for (const entry of srcset.split(',')) {
      const url = entry.trim().split(/\s+/)[0];
      if (url && !url.startsWith('http') && !url.startsWith('//') && !url.startsWith('data:')) {
        localRefs.add(url.replace(/^\//, ''));
      }
    }
  }

  // Also check imagesrcset on <link> preload tags
  const linkImgSrcsetRe = /imagesrcset=["']([^"']+)["']/gi;
  while ((m = linkImgSrcsetRe.exec(html)) !== null) {
    const srcset = m[1];
    for (const entry of srcset.split(',')) {
      const url = entry.trim().split(/\s+/)[0];
      if (url && !url.startsWith('http') && !url.startsWith('//') && !url.startsWith('data:')) {
        localRefs.add(url.replace(/^\//, ''));
      }
    }
  }

  // ── <link href="..."> for icon/manifest/preload (non-stylesheet) ─────────
  const linkHrefRe = /<link[^>]+href=["']([^"']+)["'][^>]*>/gi;
  while ((m = linkHrefRe.exec(html)) !== null) {
    // Skip external, data URIs, # anchors, and already-covered stylesheet links
    const href = m[1];
    if (
      !href.startsWith('http') &&
      !href.startsWith('//') &&
      !href.startsWith('data:') &&
      !href.startsWith('#') &&
      !href.startsWith('?')
    ) {
      localRefs.add(href.replace(/^\//, ''));
    }
  }

  // ── Verify each local reference ─────────────────────────────────────────
  for (const ref of localRefs) {
    // Skip obvious non-file references (empty, anchor-only, font preconnect)
    if (!ref || ref === '' || ref.startsWith('#')) continue;

    htmlAssetsChecked++;
    totalFilesChecked++;

    const abs = path.join(DIST, ref);
    if (fileExists(abs)) {
      pass(ref);
    } else {
      fail(`MISSING asset: ${ref}`);
      htmlAssetsMissing++;
      missingFiles++;
    }
  }

  if (htmlAssetsChecked === 0) {
    warn('No local asset references found in dist/index.html — this is unexpected for a Vite build');
  }
}

// ─── Step 3 — Debug artifact check ────────────────────────────────────────────

console.log('\n[3] Scanning dist/assets/*.js for console.log...');

let debugWarnings = 0;
const assetsDir = path.join(DIST, 'assets');

if (fs.existsSync(assetsDir)) {
  const jsFiles = fs.readdirSync(assetsDir).filter(f => f.endsWith('.js'));
  if (jsFiles.length === 0) {
    warn('No JS files found in dist/assets/ — build may be incomplete');
  }
  for (const file of jsFiles) {
    const abs = path.join(assetsDir, file);
    const src = fs.readFileSync(abs, 'utf8');
    if (src.includes('console.log')) {
      warn(`console.log found in ${path.join('assets', file)} — Vite production mode should tree-shake this`);
      debugWarnings++;
    } else {
      pass(`No console.log: assets/${file}`);
    }
  }
} else {
  warn('dist/assets/ directory not found — skipping debug artifact check');
}

// ─── Step 4 — Content preservation check ─────────────────────────────────────

console.log('\n[4] Verifying content strings in dist/index.html...');

/**
 * Exact content strings that must be present in the built index.html.
 * These come from the Content_Inventory (Requirements 3.x, 11.2, 12.1).
 *
 * @type {Array<{label: string, value: string}>}
 */
const CONTENT_STRINGS = [
  { label: 'Owner name',      value: 'Pramesh Bhurtel'               },
  { label: 'Contact email',   value: 'contact@prameshbhurtel.com.np' },
  { label: 'Phone (raw)',     value: '+977 9846236703'                },
  { label: 'Project: Gorkhas Spirit',   value: 'Gorkhas Spirit'      },
  { label: 'Project: ViperHarmonics',   value: 'ViperHarmonics'      },
  { label: 'Project: Fire Ninja',       value: 'Fire Ninja'          },
];

let contentMissing = 0;
let contentFound   = 0;
let htmlContent    = '';

if (fileExists(indexHtmlPath)) {
  htmlContent = fs.readFileSync(indexHtmlPath, 'utf8');

  for (const { label, value } of CONTENT_STRINGS) {
    // The phone number may appear URL-encoded in tel: links or as plain text.
    // Check both the raw form and the most common href-encoded variant.
    const rawFound     = htmlContent.includes(value);
    const encodedPhone = value === '+977 9846236703'
      ? htmlContent.includes('%2B977') || htmlContent.includes('+9779846236703') ||
        htmlContent.includes('9779846236703')
      : false;

    if (rawFound || encodedPhone) {
      contentFound++;
      pass(`${label}: "${value}"`);
    } else {
      fail(`MISSING content — ${label}: "${value}"`);
      contentMissing++;
    }
  }
} else {
  fail('dist/index.html not found — skipping content checks');
  contentMissing = CONTENT_STRINGS.length;
}

// ─── Summary ──────────────────────────────────────────────────────────────────

console.log('\n═══════════════════════════════════════════════════════');
console.log('  Build Validation Summary');
console.log('═══════════════════════════════════════════════════════');
console.log(`  Total files/refs checked : ${totalFilesChecked}`);
console.log(`  Missing files            : ${missingFiles}`);
console.log(`  Content strings found    : ${contentFound} / ${CONTENT_STRINGS.length}`);
console.log(`  Content strings missing  : ${contentMissing}`);
console.log(`  Debug warnings           : ${debugWarnings} (warnings only, not errors)`);

const hasRequiredFailures = missingFiles > 0 || contentMissing > 0;

if (hasRequiredFailures) {
  console.error('\n\u274C Build validation FAILED — see errors above.\n');
  process.exit(1);
} else {
  console.log('\n\u2705 Build validation PASSED — all required checks succeeded.\n');
  process.exit(0);
}
