# Implementation Plan: Portfolio Production Revamp

## Overview

This plan converts the design document into sequential coding tasks following the 7-phase migration plan: (1) Audit + content extraction + credential migration, (2) Architecture restructure, (3) UI/UX and accessibility refinement, (4) Testing infrastructure, (5) Security hardening, (6) Performance optimization, (7) Final QA and documentation. The implementation language is JavaScript (ES modules) with HTML, CSS, and Node.js test tooling (Vitest, fast-check, Playwright). All factual content is preserved exactly per the design's `src/data/content.js` schema.

The implementation order is deliberate: credentials are removed from source first, structure is fixed before styling, and every phase ends with a checkpoint verifying the production build.

## Tasks

- [x] 1. Phase 1 — Extract content data and migrate credentials to environment variables
  - [x] 1.1 Create `src/data/content.js` as the single source of truth
    - Create the exact `content` object defined in the design document (Data Models section): `name`, `role`, `bio`, `skills`, `socials` (4 items with platform/handle/url/ariaLabel), `contact` (email, phone, location, locationMapUrl), `projects` (all 5 with exact titles, descriptions, tech, links, image objects including src/srcset/sizes/alt/width/height), `seo` (canonicalUrl, analyticsId, ogImage, twitterHandle), `typing` (speed, deletingSpeed, pauseBeforeDelete, pauseBeforeNext, phrases), `cvPath`
    - Copy every factual string verbatim from the current `index.html` and `src/js/modules/config.js` — no invented data
    - Include the JSDoc `@typedef` blocks from the design; zero DOM references, zero imports; single named `content` export
    - _Requirements: 2.2, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.8_
  - [x] 1.2 Migrate `src/js/modules/config.js` to `import.meta.env` credentials
    - Replace hardcoded EmailJS literals (`service_ninaz6r`, `template_ere1ozg`, `uPoSjG7bVcAb_0Nhy`) with `import.meta.env.VITE_EMAILJS_SERVICE_ID ?? ''`, `VITE_EMAILJS_TEMPLATE_ID ?? ''`, `VITE_EMAILJS_PUBLIC_KEY ?? ''`
    - Import typing phrases/timing from `../data/content.js` (per revised config.js design in the design doc)
    - Add `fallbackEmail: content.contact.email` to the exported `Config`
    - Add JSDoc annotations
    - _Requirements: 8.1, 2.7_
  - [x] 1.3 Create `.env`, `.env.example`, and update `.gitignore`
    - Create `.env` locally with the real credentials (service ID, template ID, public key); NOT committed
    - Create `.env.example` with the exact placeholder content from the design doc (3 VITE_EMAILJS_* variables with documentation comments)
    - Add `.env` to `.gitignore`; verify `.env.example` and `.env.local` patterns are covered
    - _Requirements: 8.6, 8.1_
  - [x] 1.4 Write the audit baseline into `docs/audit-report.md`
    - Record current npm dependency versions vs latest stable (`npm outdated`), Lighthouse baseline scores for Performance/A11y/Best-Practices/SEO, `npm audit` output, WCAG AA failures found in current HTML/CSS/JS, broken/incomplete features, and `_headers` gaps
    - This is a written artifact (markdown), not application code; it informs later phases
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_
  - [x] 1.5 Update `contact.js` to consume env-based config and export pure validators
    - Change EmailJS initialization to use `Config.emailjs.*` from env vars; keep the send logic real (no mocks)
    - Export `isNonEmpty(value)` and `isValidEmail(value)` as pure functions (patterns `[^\s@]+@[^\s@]+\.[^\s@]+` and non-whitespace check) for P4 testability
    - Error toast on EmailJS failure must include `Failed to send message. Please email contact@prameshbhurtel.com.np directly.` using `Config.fallbackEmail`
    - Add inline `field-error` span population via `textContent` (full wiring in task 3.3)
    - _Requirements: 7.3, 7.4, 8.4, 11.5, 11.6_
  - [x] 1.6 Checkpoint — verify build and contact form after credential migration
    - Run `npm run build`; confirm it succeeds with `.env` present and that `dist/` JS bundle no longer contains the literal `service_ninaz6r` as a source-literal (it will contain env-injected values — verify via grep that no OTHER secret leaked)
    - Confirm `git status` shows `.env` untracked/ignored
    - Ensure build passes, ask the user if questions arise.

- [x] 2. Phase 2 — Architecture restructure
  - [x] 2.1 Restructure directories and update all references
    - Rename `src/css/` → `src/styles/`; update every `<link href>` in `index.html` and `404.html`
    - Create `src/components/` (empty, documented in README as future reusable-render pieces)
    - Create `public/` directory; move `manifest.json`, `sitemap.xml`, `robots.txt`, `_headers`, `_redirects` into it (contents unchanged, including the `/* /404.html 404` rule and `/github`, `/linkedin`, `/cv` vanity redirects)
    - _Requirements: 2.1, 12.3_
  - [x] 2.2 Update `vite.config.js` for the new build layout
    - Apply the design's config: `publicDir: 'public'`, `assetsInlineLimit: 0`, `cssCodeSplit: true`, `rollupOptions.input` (main + notFound), `assetFileNames: 'assets/[name]-[hash][extname]'`, `chunkFileNames`/`entryFileNames: 'assets/[name]-[hash].js'`
    - _Requirements: 2.1, 9.7, 12.2_
  - [x] 2.3 Add the build validation script `scripts/validate-build.js`
    - Post-build check wired into `npm run build` (`"build": "vite build && node scripts/validate-build.js"`): verify dist contains index.html, 404.html, manifest.json, sitemap.xml, robots.txt, `_headers`, `_redirects`, `assets/Pramesh-Bhurtel-Resume.pdf`, `assets/images/*`; verify no `console.log` in `dist/assets/*.js`; exit 1 on failure
    - _Requirements: 12.1, 12.6_
  - [x] 2.4 Add JSDoc annotations and strip debug code across all modules
    - Annotate every exported function in `src/js/modules/*.js` and `src/js/app.js` with JSDoc `@param`/`@returns`/`@type`
    - Remove all `console.log` statements and debug flags (retain `console.error` in the `safeInit` wrapper and the global error handlers per the design's Error Handling section)
    - _Requirements: 2.7, 12.6_
  - [x] 2.5 Remove unreferenced files and pin dependencies
    - Delete any file not in the build graph, deployment config, or docs (cross-check with audit report from 1.4)
    - Upgrade Vite to the latest stable 5.4.x and pin the exact version in `package.json`; run `npm install` to regenerate `package-lock.json`; resolve any `npm audit` high/critical findings
    - _Requirements: 2.5, 6.1, 6.2, 6.4_
  - [x] 2.6 Checkpoint — clean-machine build reproducibility
    - Delete `node_modules`, run `npm ci` (lockfile install), then `npm run build`; confirm zero integrity errors, zero unused-import warnings, and `scripts/validate-build.js` passes
    - Ensure build passes, ask the user if questions arise.

- [x] 3. Phase 3 — UI/UX and accessibility refinement
  - [x] 3.1 Expand `tokens.css` with fluid typography, touch-target, and z-index tokens
    - Add the design's tokens: `--text-h1`…`--text-mono` (clamp() fluid scale), `--touch-target: 2.75rem`, z-index scale (`--z-canvas` … `--z-cursor`); preserve all existing color/spacing/shadow tokens exactly
    - Verify no color/spacing/typographic value is hard-coded outside tokens.css in any stylesheet
    - _Requirements: 2.3, 4.2, 5.1_
  - [x] 3.2 Apply fluid typography and responsive layouts across stylesheets
    - Replace fixed/rem heading and body font sizes with the new `--text-*` tokens in `hero.css`, `sections.css`, `navigation.css`, `components.css`
    - Convert multi-column layouts to Grid/Flexbox where fixed pixel widths remain; ensure project cards collapse to a single column ≤768px and hamburger menu activates ≤768px
    - Ensure every interactive element has ≥44×44px effective touch area on touch viewports (use `--touch-target` on padding/min-height)
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  - [x] 3.3 Restructure `index.html` sections per the design markup
    - Implement the design's HTML for: navbar (aria-controls, aria-expanded on hamburger, `role="list"` nav menu), hero (single `<h1>` with `aria-labelledby="hero-heading"`, `picture`+`srcset`+`sizes` for avatar with `fetchpriority="high"` and explicit width/height, hidden `#cv-download-link` with `download`), about (skills grid with `role="list"`/`role="listitem"`), projects (5 `<article>` cards with lazy `picture` images, width/height on every `<img>`), contact (every input/textarea with `<label for>`, `aria-describedby`, `field-error` span with `role="alert"`), footer (year span set via `textContent`)
    - Every `<a target="_blank">` gets `rel="noopener noreferrer"` (socials, project links)
    - Preserve verbatim: all OG/Twitter/JSON-LD meta, canonical link, GA script with G-DXRBV7TEVB, all factual text
    - _Requirements: 3.1, 3.2, 3.4, 3.7, 4.1, 4.3, 4.4, 4.6, 4.7, 4.8, 8.3, 10.1, 10.2, 10.5, 9.6, 9.8_
  - [x] 3.4 Wire inline form errors in `contact.js`
    - Implement `showFieldError`/`clearFieldError` using `textContent` only; validate on blur and submit; block `emailjs.sendForm` when any required field is empty/whitespace or email is invalid; populate the corresponding `field-error` span
    - _Requirements: 7.3, 8.4, 11.5, 11.6_
  - [x] 3.5 Add focus indicators and reduced-motion guards
    - Add `:focus-visible` rules for all interactive elements (min 3:1 contrast via `--border-accent`/`--accent-glow`)
    - Add `@media (prefers-reduced-motion: reduce)` overrides for every decorative animation: `.orbit-wrapper`, `.orbit-icon`, grain canvas, typing cursor blink, `.reveal-init`/`.slide-in-*` entrances, `#scroll-progress`, `.section-title::after`; content elements stay `opacity: 1`, `transform: none`
    - Add `body.reduced-motion` class injection in `app.js` when the media query matches, with CSS rules replicating the `@media` overrides
    - _Requirements: 4.7, 10.3, 10.6, 11.9_
  - [x] 3.6 Checkpoint — visual and a11y verification of the rebuilt page
    - Run `npm run build && npm run preview`; verify single h1, heading order, labeled inputs, focus rings, hamburger keyboard operability (Tab/Enter/Escape), and reduced-motion suppression (devtools emulation)
    - Ensure build passes, ask the user if questions arise.

- [x] 4. Phase 4 — Testing infrastructure
  - [x] 4.1 Install test tooling and add test scripts
    - `npm i -D vitest jsdom fast-check @playwright/test` (exact pinned versions); add scripts: `test: vitest --run`, `test:e2e: playwright test`, `test:all`
    - Add `vitest.config.js` (jsdom environment) and `playwright.config.js` (webServer: `npm run preview` on port 4173)
    - _Requirements: 11.1_
  - [x] 4.2 Implement P1 — content inventory snapshot test
    - Create `tests/unit/content.test.js` per the design: read `dist/index.html`, assert every `content.js` item appears as a substring (name, email, phone, location, CV path, all project titles + description fragments, all social URLs, all skills, GA ID, canonical URL)
    - **Property 1: Content inventory round-trip**
    - **Validates: Requirements 3.1–3.8, 11.2**
  - [x] 4.3 Implement P4 — contact form validation property-based tests
    - Create `tests/unit/contact.test.js` using fast-check (200 runs per property): valid emails accepted, malformed strings rejected, all-whitespace rejected as empty, non-whitespace accepted
    - **Property 4: Contact form validation blocks sends for all invalid inputs**
    - **Validates: Requirements 11.5, 11.6**
  - [x] 4.4 Implement P5 + P6 — build integrity integration tests
    - Create `tests/integration/build-integrity.test.js`: JSDOM parse of `dist/index.html` asserting exactly one `<h1>`, no skipped heading levels, every input/textarea label-associated (P5); every local `assets/…` URL in HTML/CSS resolves to an existing file in `dist/` (P6)
    - **Property 5: HTML structure invariants; Property 6: Build output asset integrity**
    - **Validates: Requirements 10.1, 10.2, 11.7, 11.8, 12.1**
  - [x] 4.5 Implement P3 — link integrity integration test
    - Create `tests/integration/links.test.js`: HEAD each external https URL found in `dist/index.html` (assert < 400, 60s timeout, skippable locally via env flag); assert every `#anchor` href resolves via `document.getElementById`
    - **Property 3: All links in production output return non-error HTTP status**
    - **Validates: Requirements 7.8, 11.4**
  - [x] 4.6 Implement P7 — reduced-motion CSS static analysis
    - Create `tests/integration/reduced-motion.test.js`: parse all CSS in `dist/assets/*.css`; assert every selector with a decorative `animation`/`transition` rule has a matching override inside `@media (prefers-reduced-motion: reduce)` or `body.reduced-motion`
    - **Property 7: Reduced-motion guards suppress all decorative animations**
    - **Validates: Requirements 10.6, 11.9**
  - [x] 4.7 Implement P2 + e2e journeys in Playwright
    - `tests/e2e/overflow.spec.js`: 11 viewport widths (320…2560), assert `scrollWidth - innerWidth <= 0` (P2)
    - `tests/e2e/navigation.spec.js` (each nav link scrolls to its section), `cv-download.spec.js` (download initiated), `contact-form.spec.js` (valid submit with mocked EmailJS network layer → success toast; blank submit → inline errors and no network call), `404.spec.js` (unrecognized path serves 404 page)
    - **Property 2: Zero horizontal overflow across all viewport widths**
    - **Validates: Requirements 5.6, 11.3, 11.10, 7.1, 7.2, 7.3**
  - [x] 4.8 Checkpoint — full test suite green
    - Run `npm run build && npm run test && npm run test:e2e`; fix failures until both exit 0
    - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Phase 5 — Security hardening
  - [x] 5.1 Apply the full `_headers` security and cache policy
    - Write the design's complete header set into `public/_headers`: CSP (script-src self + unsafe-inline + googletagmanager + cdn.jsdelivr.net; style/font/img/connect rules per design), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` disabling camera/mic/geo/payment/usb; `no-cache` for `/index.html` and `/404.html`; 1-year immutable cache for `/assets/*.js`, `*.css`, images, and PDF
    - _Requirements: 8.2, 12.4, 12.5_
  - [x] 5.2 Audit DOM safety across all modules
    - Grep for `innerHTML`/`outerHTML`/`document.write`; migrate any usage with dynamic data to `textContent` (allowed static-literal usages per design: toast SVG icons, orbit keyframes style block, image error placeholder)
    - Verify all JS-generated anchors with `target="_blank"` include `rel="noopener noreferrer"`
    - _Requirements: 8.3, 8.4_
  - [x] 5.3 Verify production dependency audit
    - Run `npm audit --production`; resolve any high/critical findings (upgrade or replace packages); document the resolution in the README dependency-purpose list
    - _Requirements: 6.2, 6.5, 8.5_
  - [x] 5.4 Checkpoint — headers verified in preview
    - Run `npm run build && npm run preview`; use devtools (or curl against the preview server where supported) to confirm headers are emitted and the site still renders under the CSP (no console CSP violations)
    - Ensure build passes, ask the user if questions arise.

- [x] 6. Phase 6 — Performance optimization
  - [x] 6.1 Implement critical CSS loading strategy
    - In `index.html`: keep tokens/reset/layout/animations/navigation/hero CSS synchronous; load `sections.css` and `components.css` via the `media="print" onload="this.media='all'"` pattern with a `<noscript>` fallback
    - Verify `cssCodeSplit: true` produces separate hashed chunks so the split survives the build
    - _Requirements: 9.4, 9.7_
  - [x] 6.2 Defer non-critical JS and audit images
    - Confirm `type="module"` defer semantics for app.js; optionally dynamic-import `cursor.js`/`qol.js`/`grains.js` per the design's optional pattern
    - Verify every `<img>` has explicit `width`/`height`, non-initial-viewport images have `loading="lazy"`, hero avatar has `fetchpriority="high"`; confirm `srcset`/`sizes` variants exist for all images (400w/800w webp)
    - _Requirements: 9.5, 9.6, 9.8, 5.7_
  - [x] 6.3 Measure and fix Lighthouse targets
    - Run `npm run build && npm run preview`; run Lighthouse (mobile emulation) against the preview server; iterate until Performance ≥90, LCP ≤2.5s, CLS ≤0.1, Accessibility ≥95, SEO ≥95; record final scores in `docs/audit-report.md`
    - _Requirements: 9.1, 9.2, 9.3, 10.9_

- [x] 7. Phase 7 — Final QA and documentation
  - [x] 7.1 Rewrite `README.md` and document environment variables
    - Cover: project overview, live URL, stack, prerequisites, `npm install`, `.env` setup from `.env.example` (document each VITE_EMAILJS_* variable's purpose), `npm run dev`/`build`/`preview`/`test`/`test:e2e`, Cloudflare deployment (`wrangler deploy`), dependency purposes; remove all placeholder boilerplate
    - Add inline comments in `wrangler.jsonc` for compatibility date/flags and observability per the design's annotated version
    - _Requirements: 13.1, 13.2, 13.3, 13.5, 12.8_
  - [x] 7.2 Final acceptance — full verification pass
    - Sequence: `npm run build` (validate-build passes) → `npm run test` (P1, P4, P5, P6, P7 green) → `npm run test:e2e` (P2 + 4 journeys green) → run P3 link check → `npm run preview` smoke (no console errors, CV download works, nav scrolls, form validates) → Lighthouse final scores recorded
    - Verify: dist manifest complete (index, 404, manifest, sitemap, robots, _headers, _redirects, PDF, images, hashed bundles), zero `console.log` in output, `.env` gitignored, `_redirects` vanity links intact (/github, /linkedin, /cv, catch-all 404)
    - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP — none are marked optional here because all test tasks are requirements (R11); if time-constrained, tasks 4.5 (external link check) and 6.3 (Lighthouse iteration) can be deferred to CI.
- Each task references specific requirement clauses for traceability; test tasks annotate their P1–P7 correctness property.
- Content preservation is verified continuously by P1 (task 4.2) which runs against every build.
- Testing is never standalone: all test sub-tasks live under their implementation phases or the testing phase, with checkpoints validating the production build (`npm run build`) rather than the dev server.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0,  "tasks": ["1.1"] },
    { "id": 1,  "tasks": ["1.2", "1.3", "1.4"] },
    { "id": 2,  "tasks": ["1.5"] },
    { "id": 3,  "tasks": ["1.6"] },
    { "id": 4,  "tasks": ["2.1"] },
    { "id": 5,  "tasks": ["2.2", "2.3", "2.4"] },
    { "id": 6,  "tasks": ["2.5"] },
    { "id": 7,  "tasks": ["2.6"] },
    { "id": 8,  "tasks": ["3.1"] },
    { "id": 9,  "tasks": ["3.2", "3.3", "3.5"] },
    { "id": 10, "tasks": ["3.4"] },
    { "id": 11, "tasks": ["3.6"] },
    { "id": 12, "tasks": ["4.1"] },
    { "id": 13, "tasks": ["4.2", "4.3", "4.4", "4.6"] },
    { "id": 14, "tasks": ["4.5", "4.7"] },
    { "id": 15, "tasks": ["4.8"] },
    { "id": 16, "tasks": ["5.1", "5.2"] },
    { "id": 17, "tasks": ["5.3"] },
    { "id": 18, "tasks": ["5.4"] },
    { "id": 19, "tasks": ["6.1", "6.2"] },
    { "id": 20, "tasks": ["6.3"] },
    { "id": 21, "tasks": ["7.1"] },
    { "id": 22, "tasks": ["7.2"] }
  ]
}
```

Wave rationale: content.js (1.1) precedes config migration (1.2) which consumes it; contact.js (1.5) depends on both 1.2 and 1.3; HTML restructure (3.3) and CSS tokens (3.1) precede form wiring (3.4); all implementation precedes tests (wave 12+); tests precede security header application (5.1) so P6 asset checks run on the final file set; performance work (6.x) precedes final acceptance (7.2). Test tasks within wave 13–14 are independent of each other; e2e (4.7) is separated from build-integrity tests to avoid file contention on `dist/`.
