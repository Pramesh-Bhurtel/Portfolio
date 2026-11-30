# Portfolio Site — Pre-Revamp Audit Report

**Generated:** 2026-07-14  
**Audited repository:** `e:\PRAMESH\GitHub\Portfolio`  
**Live URL:** https://prameshbhurtel.com.np/  
**Audit scope:** Requirement 1 (R1.1 – R1.7) of the `portfolio-production-revamp` spec

---

## Table of Contents

1. [Dependency Audit (R1.1)](#1-dependency-audit-r11)
2. [Unused / Unreferenced Files (R1.2)](#2-unused--unreferenced-files-r12)
3. [Hardcoded Secrets (R1.3)](#3-hardcoded-secrets-r13)
4. [HTTP Security Headers (R1.4)](#4-http-security-headers-r14)
5. [Accessibility Defects (R1.5)](#5-accessibility-defects-r15)
6. [Pre-Revamp Lighthouse Baseline (R1.6)](#6-pre-revamp-lighthouse-baseline-r16)
7. [Broken / Incomplete Features (R1.7)](#7-broken--incomplete-features-r17)

---

## 1. Dependency Audit (R1.1)

### 1.1 npm Dependencies

| Package | Type | Current version (package.json) | Latest stable (npm) | Used in production build? | Role |
|---------|------|-------------------------------|---------------------|--------------------------|------|
| `vite` | `devDependency` | `^5.0.0` | `8.4.0` (latest); `5.4.21` (latest 5.x) | No — build tool only, not bundled | Bundles and serves the site; not shipped to production |

There are **no `dependencies`** (runtime npm packages) — all third-party runtime libraries (EmailJS, Google Fonts, devicons CDN) are loaded via external `<script>` or `<link>` tags at runtime, not installed as npm packages.

### 1.2 Findings

| Finding | Severity | Status |
|---------|----------|--------|
| `vite` version range is `^5.0.0` — a caret range that accepts any `5.x.x`. Requirement 6.1 mandates an exact pin. | Medium | **TO FIX** (Phase 1) |
| `vite` is 3 major versions behind latest stable (`8.4.0`). The latest 5.x patch is `5.4.21`. Requirement 6.1 says pin to latest stable at time of revamp. | Medium | **TO FIX** (Phase 1) |
| No `test`, `lint`, or `typecheck` scripts are defined in `package.json`. | Medium | **TO FIX** (Phase 4) |
| No other devDependencies are present (Vitest, fast-check, Playwright, ESLint, etc.) — required for the test suite specified in Requirement 11. | Medium | **TO FIX** (Phase 4) |

---

## 2. Unused / Unreferenced Files (R1.2)

### 2.1 Files inspected

The following file/directory inventory was checked against the build graph (`vite.config.js` inputs: `index.html`, `404.html`), the deployment config (`wrangler.jsonc`, `_headers`, `_redirects`), and project documentation (`README.md`).

### 2.2 Known-unreferenced candidates

| Path | Reason | Status |
|------|--------|--------|
| `assets/images/gorkhas.spirit.jpg` | The source `<picture>` elements in `index.html` reference only `.webp` variants (`gorkhas.spirit-400.webp`, `gorkhas.spirit.webp`). The `.jpg` original is not referenced by any HTML, CSS, JS, or config file. | **TO FIX** — safe to remove |
| `assets/images/ViperHarmonics.png` | Only `.webp` variants are referenced in `index.html` (`ViperHarmonics-400.webp`, `ViperHarmonics.webp`). The `.png` original is unreferenced. | **TO FIX** — safe to remove |
| `assets/images/thumbnail.webp` / `thumbnail.png` | Referenced in `<link rel="icon">` and `<link rel="apple-touch-icon">` in both `index.html` and `404.html`, and in Open Graph / JSON-LD metadata. **Not unused** — keep. | ACCEPTABLE |

### 2.3 No dist/ leftovers or stray files

No `dist/` directory, `.DS_Store`, `*.log`, `.env`, or other development artifacts are committed to the repository. The `.gitignore` file is in place. No stray test files or old config duplicates were found.

### 2.4 Summary

| Category | Count |
|----------|-------|
| Unreferenced image files | 2 (`gorkhas.spirit.jpg`, `ViperHarmonics.png`) |
| Committed development artifacts | 0 |
| Stale config files | 0 |

---

## 3. Hardcoded Secrets (R1.3)

### 3.1 EmailJS credentials in `src/js/modules/config.js`

```js
// src/js/modules/config.js  (lines 12-16)
emailjs: {
  serviceId:  'service_ninaz6r',
  templateId: 'template_ere1ozg',
  publicKey:  'uPoSjG7bVcAb_0Nhy'
}
```

| Credential | Value (committed) | Risk |
|------------|-------------------|------|
| EmailJS Service ID | `service_ninaz6r` | Medium — exposes the linked EmailJS service account |
| EmailJS Template ID | `template_ere1ozg` | Medium — exposes the email template |
| EmailJS Public Key | `uPoSjG7bVcAb_0Nhy` | High — a public key is designed for client-side use but exposure in source control makes it trivial to abuse the quota |

**Note:** EmailJS public keys are intentionally browser-visible at runtime, but storing them as source-code literals means they appear in git history permanently even after migration. The correct pattern is `import.meta.env.VITE_EMAILJS_*` injected at build time.

| Finding | Status |
|---------|--------|
| All three EmailJS credentials are hard-coded string literals in a committed source file. | **TO FIX** — task 1.2 (migrate to `.env` / `import.meta.env`) |
| No `.env` or `.env.example` file exists in the repository. | **TO FIX** — task 1.2 |

---

## 4. HTTP Security Headers (R1.4)

### 4.1 Current `_headers` file (complete)

```
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/*.css
  Cache-Control: public, max-age=31536000, immutable

/*.js
  Cache-Control: public, max-age=31536000, immutable

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

### 4.2 Header gap analysis

| Header | Required by R8.2 | Present in `_headers` | Status |
|--------|-------------------|----------------------|--------|
| `Content-Security-Policy` | Yes | **No** | **TO FIX** (Phase 3) |
| `X-Content-Type-Options: nosniff` | Yes | Yes | ACCEPTABLE |
| `X-Frame-Options: DENY` | Yes | Yes | ACCEPTABLE |
| `Referrer-Policy: strict-origin-when-cross-origin` | Yes | Yes | ACCEPTABLE |
| `Permissions-Policy` (camera, mic, geolocation disabled) | Yes | Yes | ACCEPTABLE |
| `Cache-Control: no-cache` for `index.html` / `404.html` | Required by R12.5 | **No** | **TO FIX** (Phase 3) |
| `Cache-Control: max-age=31536000, immutable` for hashed assets | Required by R12.4 | Partial — applies to `/*.css`, `/*.js`, `/assets/*` but filenames are not yet hashed in this pre-revamp build | **TO FIX** (Phase 1 build config) |

### 4.3 Content-Security-Policy notes

The site loads resources from several external origins that any future CSP must explicitly allow:

| Origin | Used for |
|--------|----------|
| `https://www.googletagmanager.com` | Google Analytics script tag |
| `https://www.google-analytics.com` | GA data endpoint |
| `https://fonts.googleapis.com` | Google Fonts stylesheet |
| `https://fonts.gstatic.com` | Google Fonts font files |
| `https://cdn.jsdelivr.net` | devicons SVG images for orbit icons |
| `https://emailjs.com` / `https://api.emailjs.com` | Contact form submission API |

---

## 5. Accessibility Defects (R1.5)

### 5.1 Heading hierarchy

| Finding | Location | Status |
|---------|----------|--------|
| The page has exactly **one `<h1>`** (`<h1 class="hero-title">`). This is correct per R10.1. | `index.html` line ~170 | ACCEPTABLE |
| The `<h1>` wraps only the typing-effect `<span>` and a cursor `<span aria-hidden>`. The visible text is "Computer Science" (the initial seed before JS replaces it). Screen readers will announce the h1 as "Computer Science" with no context unless JS runs. The design spec addresses this with `aria-labelledby="hero-heading"` on the section. | `index.html` hero section | **TO FIX** (Phase 2) |
| `<section id="home">` and all other `<section>` elements have no `aria-labelledby` attribute — the heading IDs are not wired to the section. | All sections in `index.html` | **TO FIX** (Phase 2) |
| Heading levels descend correctly: `h1` → `h2` (About Me, My Projects, Get In Touch) → `h3` (Skills & Technologies, project names). No levels are skipped. | `index.html` | ACCEPTABLE |

### 5.2 Contact form labels and ARIA

| Finding | Location | Status |
|---------|----------|--------|
| The contact form has `<label for="name">`, `<label for="email">`, `<label for="subject">`, `<label for="message">` — all properly associated via `for`/`id`. | `index.html` contact section | ACCEPTABLE |
| The form includes a **Subject** field that is **not present in the design spec** (design spec has Name, Email, Message only). This may be a discrepancy. | `index.html` | **TO FIX** — verify intent in Phase 2 |
| None of the form inputs have `aria-required="true"`, `aria-describedby` wiring, or `<span role="alert">` error targets. Error feedback is handled by `.error-message` spans with no `role="alert"` or `aria-live`. | `index.html` contact form | **TO FIX** (Phase 2) |
| The `<form>` element has no `aria-label` or `aria-labelledby` attribute. | `index.html` | **TO FIX** (Phase 2) |

### 5.3 Touch targets

| Finding | Location | Status |
|---------|----------|--------|
| `--touch-target: 2.75rem` (≈ 44px) is defined in `tokens.css`. | `src/css/tokens.css` | ACCEPTABLE |
| Buttons must actually use `min-height: var(--touch-target)` or equivalent in component styles. Visual inspection required; no automated check was performed here. | `src/css/components.css` | Manual verification needed |

### 5.4 Focus indicators

| Finding | Location | Status |
|---------|----------|--------|
| A global `:focus-visible` rule sets `outline: 2px solid var(--accent); outline-offset: 2px`. This is present in `reset.css`. | `src/css/reset.css` lines 74-77 | ACCEPTABLE (baseline present) |
| Form inputs have a `:focus` rule with `border-color: var(--accent)` but no explicit `outline`. Combined with the global `:focus-visible`, contrast ratio of the red accent (`#E11D48`) against the dark card background needs manual verification to confirm ≥ 3:1 (R10.3). | `src/css/components.css` | Manual color-contrast check needed |
| Navigation links and orbit icon buttons have no explicit `:focus-visible` overrides — they rely on the global rule. | `src/css/navigation.css` | ACCEPTABLE unless overridden somewhere |

### 5.5 Reduced-motion

| Finding | Location | Status |
|---------|----------|--------|
| A `@media (prefers-reduced-motion: reduce)` block is present in `animations.css` and sets `animation-duration: 0.01ms`, `transition-duration: 0.01ms`, `scroll-behavior: auto` on `*, *::before, *::after`. | `src/css/animations.css` lines 158-164 | ACCEPTABLE (global blanket rule present) |
| The blanket `*` override does not distinguish decorative from content-revealing animations. `scroll-triggered` entrance classes (`.slide-in-left`, `.slide-in-right`, `.slide-in-up`) set `opacity: 0` initially; if `transition-duration: 0.01ms` fires these elements should still appear, but JS-driven `IntersectionObserver` class toggling is not suppressed. | `src/js/modules/scroll.js` | **TO FIX** (Phase 2 — apply `.reduced-motion` class via JS as the design spec describes) |
| The canvas grain overlay and orbit animation are purely JS-driven; the CSS reduced-motion rule does not stop them from running. | `grains.js`, `orbit.js` | **TO FIX** (Phase 2 — JS must check `prefersReducedMotion()` before initializing these) |

### 5.6 aria-hidden on meaningful content

| Finding | Location | Status |
|---------|----------|--------|
| Orbit icon `<img>` elements inside orbit buttons have `alt` text (e.g., `alt="HTML"`) but the button also has `aria-label`. The redundant `alt` text is acceptable — screen readers will read the button's `aria-label`. | `index.html` orbit wrappers | ACCEPTABLE |
| Social link `<svg>` icons have `aria-hidden="true"` and the containing `<a>` has an `aria-label`. Correct pattern. | `index.html` hero-social and contact-info | ACCEPTABLE |
| `#cv-download-link` (the hidden `<a>` triggered by JS) has `aria-hidden="true"` and `tabindex="-1"`. Correct — the user-visible button is the trigger. | `index.html` | ACCEPTABLE |
| `about-visual` code animation `<div>` does not have `aria-hidden="true"` despite being purely decorative. | `index.html` about section | **TO FIX** (Phase 2) |

### 5.7 Color contrast

Exact contrast ratio verification requires a browser or design tool. Based on the design tokens:

| Token pair | Approximate ratio | Requirement | Assessment |
|-----------|-------------------|-------------|------------|
| `--text` (#F3F4F6) on `--bg-1` (#0A0A0A) | ~18:1 | ≥ 4.5:1 body text | ACCEPTABLE |
| `--text` (#F3F4F6) on `--bg-2` (#121212) | ~16:1 | ≥ 4.5:1 body text | ACCEPTABLE |
| `--muted` (#9CA3AF) on `--bg-1` (#0A0A0A) | ~7.1:1 | ≥ 4.5:1 body text | ACCEPTABLE |
| `--accent` (#E11D48) on `--bg-1` (#0A0A0A) | ~4.6:1 | ≥ 3:1 large/UI text | ACCEPTABLE (marginal — verify manually) |
| `--accent` (#E11D48) on `--card` (#171717) | ~4.1:1 | ≥ 3:1 large/UI text | Manual verification needed |

**Note:** These are approximations. Full WCAG AA compliance requires manual testing with assistive technologies and a contrast analyzer tool.

### 5.8 Navigation ARIA

| Finding | Location | Status |
|---------|----------|--------|
| `<nav aria-label="Main navigation">` present. | `index.html` | ACCEPTABLE |
| Hamburger button has `aria-label="Toggle menu"` and `aria-expanded="false"`. Missing `aria-controls="nav-menu"`. | `index.html` | **TO FIX** (Phase 2) |
| `<ul class="nav-menu">` has no `role="list"` override (not strictly required; `<ul>` is implicitly a list). | `index.html` | ACCEPTABLE |
| `<main>` element is present with no `role` attribute (implicit `role="main"` is correct). | `index.html` | ACCEPTABLE |
| `<footer>` element is present. No `role="contentinfo"` attribute (implicit semantics are correct in HTML5). | `index.html` | ACCEPTABLE |

---

## 6. Pre-Revamp Lighthouse Baseline (R1.6)

Automated Lighthouse scoring against the live production URL (https://prameshbhurtel.com.np/) requires a real browser session and cannot be measured in a static code audit. This section records what can be inferred from code review as a pre-revamp baseline; live scores are **pending live measurement**.

### 6.1 Code-inferred signals

| Metric | Evidence from code | Expected baseline |
|--------|-------------------|-------------------|
| **Performance** | Single Vite bundle entry, non-critical CSS deferred via `media="print"` trick, `<script type="module">` is deferred by default, hero image has `fetchpriority="high"`. | Good — expected ≥ 85 mobile |
| **LCP** | Hero `<img src="assets/images/img-800.webp" fetchpriority="high" decoding="sync">` with `<link rel="preload" as="image">` in `<head>`. WebP format. | Good — LCP candidate is correctly prioritized; expect ≤ 2.5 s on a reasonable connection |
| **CLS** | Hero image has explicit `width="400" height="400"`. All project images have `width="600" height="400"`. Browser can reserve layout space before images load. | Low CLS expected (≤ 0.1) |
| **FCP** | Critical CSS (`tokens.css`, `layout.css`, `animations.css`, `reset.css`, `navigation.css`, `hero.css`) is loaded synchronously in `<head>`. Fonts are preloaded. | Reasonable FCP, potentially impacted by Google Fonts blocking |
| **Accessibility** | Missing `aria-controls` on hamburger, missing `aria-labelledby` on sections, missing `role="alert"` on form errors, `about-visual` not hidden. | Expected Lighthouse accessibility ~85-90 (not 95+) |
| **Best Practices** | EmailJS credentials in source, no CSP header, assets not cache-busted (no content hash). | Expected ~85 |
| **SEO** | Canonical URL, Open Graph, Twitter Card, JSON-LD (`Person` + `WebSite`), `robots.txt`, `sitemap.xml`, `meta description`, `meta keywords` all present. | Expected ≥ 95 |

### 6.2 Action required

A live Lighthouse run should be executed against https://prameshbhurtel.com.np/ before any changes are deployed, and the scores recorded here as the official pre-revamp baseline. Command:

```sh
npx lighthouse https://prameshbhurtel.com.np/ --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=docs/lighthouse-baseline.json
```

---

## 7. Broken / Incomplete Features (R1.7)

### 7.1 Contact form (EmailJS)

| Sub-item | Assessment | Status |
|----------|------------|--------|
| EmailJS loaded dynamically | `contact.js` dynamically imports the EmailJS SDK. The import mechanism uses `import.meta.env` — but the current `config.js` uses string literals, not env vars. | **TO FIX** (task 1.2) |
| Functionality with valid credentials | The EmailJS integration should work correctly assuming the service, template, and public key are valid and the EmailJS account is active. The form has Name, Email, Subject, Message fields. | Pending env var migration; test after task 1.2 |
| Form validation | Client-side validation is in `contact.js`. Errors display via `.error-message` spans, but these lack `role="alert"` for screen reader announcements. | **TO FIX** (Phase 2) |
| Subject field | The current HTML has a Subject field not present in the design spec. This should be reconciled. | **TO FIX** (Phase 2) |

### 7.2 Download CV

| Sub-item | Assessment | Status |
|----------|------------|--------|
| PDF file exists | `assets/Pramesh-Bhurtel-Resume.pdf` is present in the repository. | ACCEPTABLE |
| Button mechanism | `download.js` shows the overlay, waits 700 ms, clicks `#cv-download-link`, hides overlay. The hidden `<a download>` points to `assets/Pramesh-Bhurtel-Resume.pdf`. | ACCEPTABLE — should work in production |
| `_redirects` shortlink | `/cv` → `/assets/Pramesh-Bhurtel-Resume.pdf 301` is configured. | ACCEPTABLE |

### 7.3 Film grain canvas

| Sub-item | Assessment | Status |
|----------|------------|--------|
| Implementation | `grains.js` renders a canvas overlay. `initGrains()` is called in `app.js` and in `404.html`. | ACCEPTABLE — should work |
| Reduced motion | `grains.js` does not check `prefersReducedMotion()` before animating. | **TO FIX** (Phase 2) |

### 7.4 Custom cursor

| Sub-item | Assessment | Status |
|----------|------------|--------|
| Implementation | `cursor.js` is initialized in `app.js` and `404.html`. CSS shows the cursor only on `@media (min-width: 1024px)` via `.has-custom-cursor`. | ACCEPTABLE — desktop only by design; mobile falls back |
| `body.has-custom-cursor` | CSS sets `cursor: none` when this class is present, so `cursor.js` must add it on desktop. This is the expected pattern. | ACCEPTABLE |

### 7.5 Typing effect

| Sub-item | Assessment | Status |
|----------|------------|--------|
| Implementation | `typing.js` cycles through `Config.phrases`. Initial seed in HTML is `"Computer Science"`. | ACCEPTABLE |
| `aria-live` | The `#typing-text` span has no `aria-live` attribute. The design spec sets it to `aria-live="off"` to suppress noisy announcements. Currently absent. | **TO FIX** (Phase 2) |
| Reduced motion | The `typing.js` module does not appear to check `prefersReducedMotion()` to stop the blinking cursor. The CSS blanket override reduces transition duration to 0.01 ms but does not stop JS-driven text cycling. | **TO FIX** (Phase 2) |

### 7.6 Orbit animation

| Sub-item | Assessment | Status |
|----------|------------|--------|
| Implementation | Six `.orbit-wrapper.random-orbit` divs with `<button>` orbit icons. Animated via `orbit.js` and CSS keyframes in `animations.css`. | ACCEPTABLE |
| CDN dependency | Icons loaded from `cdn.jsdelivr.net/gh/devicons/devicon` and `cdn.jsdelivr.net/gh/callback-io/allogo` (CapCut icon). These are third-party CDN resources. If the CDN is unavailable the icons will fail to load. | ACCEPTABLE (external CDN; acceptable risk for a portfolio) |
| Reduced motion | `orbit.js` does not check `prefersReducedMotion()`. The CSS blanket override stops keyframe animations via `animation-duration: 0.01ms` but JS-driven position updates (if any) may still run. | **TO FIX** (Phase 2) |

### 7.7 Google Analytics

| Sub-item | Assessment | Status |
|----------|------------|--------|
| Measurement ID | `G-DXRBV7TEVB` is hardcoded in `index.html` (inline `gtag()` initialization). | ACCEPTABLE — GA IDs are public-facing and do not need to be environment variables; Requirement 3.6 mandates this ID is preserved. |
| `gtag` fires on page view | The standard `gtag('config', 'G-DXRBV7TEVB')` call is present. | ACCEPTABLE |
| Not present in `404.html` | The 404 page does not include the gtag snippet. If tracking 404 hits is desired, add it. | Minor gap — not in requirements; informational only |

### 7.8 Scroll-to-top button

| Sub-item | Assessment | Status |
|----------|------------|--------|
| `#scroll-top` button is present in HTML | Rendered as `↑` with `aria-label="Scroll to top"`. | ACCEPTABLE |
| Scroll progress bar | `#scroll-progress` div is present in HTML with `aria-hidden="true"`. Managed by `scroll.js`. | ACCEPTABLE |

---

## Summary of Issues by Status

| Status | Count | Description |
|--------|-------|-------------|
| **TO FIX** | 19 | Issues requiring code changes in the revamp phases |
| ACCEPTABLE | ~25 | Existing code that meets requirements or is by design |
| Pending verification | 3 | Require browser/manual testing (Lighthouse live run, touch target sizing, color contrast manual check) |

### High-priority TO FIX items (blocking security / core functionality)

1. **R1.3 / R8.1** — EmailJS credentials hard-coded in `config.js` → migrate to `.env` (task 1.2)
2. **R1.4 / R8.2** — No `Content-Security-Policy` header in `_headers` (Phase 3)
3. **R1.4 / R12.5** — No `Cache-Control: no-cache` for `index.html` / `404.html` (Phase 3)
4. **R6.1** — Vite version not pinned exactly; range `^5.0.0` resolves to `5.x.x` while latest stable is `8.4.0` (Phase 1)
5. **R1.5 / R10.6** — JS-driven animations (grains, orbit, typing cursor) not suppressed when `prefers-reduced-motion: reduce` is active (Phase 2)
6. **R1.5 / R10.2** — Contact form missing `aria-required`, `aria-describedby`, and `role="alert"` on error spans (Phase 2)
7. **R1.2** — Two unreferenced image files (`gorkhas.spirit.jpg`, `ViperHarmonics.png`) should be removed (task 1.3)
