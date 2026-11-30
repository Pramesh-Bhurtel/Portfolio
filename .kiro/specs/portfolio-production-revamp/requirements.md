# Requirements Document

## Introduction

This document specifies the requirements for a complete engineering overhaul of Pramesh Bhurtel's personal portfolio website (https://prameshbhurtel.com.np/). The revamp transforms the existing static single-page site into a professionally engineered, modern, premium-quality, production-ready website. The scope covers repository audit, architectural modernization, UI/UX redesign, full responsive engineering, dependency upgrades, production-grade feature verification, security hardening, performance optimization, SEO and accessibility improvements, testing and QA, production deployment readiness, and documentation cleanup.

A non-negotiable constraint governs every requirement in this document: all existing factual content — personal identity, bio, interests, skills, project details, contact information, social links, CV asset, and all SEO/analytics metadata — must be preserved exactly as it exists in the current site. Visual presentation, layout, and typographic hierarchy may be improved; factual content may not be altered, removed, or augmented with invented information.

## Glossary

- **Portfolio_Site**: The single-page static website deployed at https://prameshbhurtel.com.np/.
- **Build_System**: The Vite 5 toolchain used to bundle and output production assets into the `dist/` directory.
- **Revamp_Codebase**: The restructured, refactored source tree produced by this engineering overhaul.
- **Content_Inventory**: The canonical set of factual data items extracted from the current site — names, emails, phone numbers, URLs, project titles and descriptions, social handles, and CV asset path — used as the ground truth for content preservation verification.
- **Audit_Report**: A written document produced at the start of the project that records outdated dependencies, unused files, security findings, performance bottlenecks, and accessibility defects found in the existing repository.
- **Design_Token**: A named CSS custom property (e.g., `--accent`, `--font-primary`, `--space-md`) defined in a central tokens file and consumed throughout the stylesheet.
- **CSP**: Content Security Policy — an HTTP response header that restricts the origins from which the browser may load scripts, styles, and other resources.
- **EmailJS**: The third-party browser-based email service (service ID `service_ninaz6r`, template `template_ere1ozg`) used to deliver contact-form submissions.
- **Cloudflare_Deployment**: The production hosting environment configured via `wrangler.jsonc`, using Cloudflare Workers Assets with `dist/` as the asset directory.
- **CLS**: Cumulative Layout Shift — a Core Web Vital measuring unexpected layout movement during page load.
- **FCP**: First Contentful Paint — the time from navigation start until the browser renders the first piece of DOM content.
- **LCP**: Largest Contentful Paint — the time until the largest visible content element is rendered.
- **WCAG_AA**: Web Content Accessibility Guidelines 2.2 Level AA — the accessibility conformance target for the Portfolio_Site.
- **Reduced_Motion**: The user preference expressed via the `prefers-reduced-motion: reduce` media query indicating that decorative animations should be suppressed.
- **Semantic_HTML**: HTML markup that uses elements according to their intended meaning (e.g., `<nav>`, `<main>`, `<section>`, `<article>`, `<h1>`–`<h6>`) rather than purely for visual effect.
- **Touch_Target**: An interactive element's tappable area, which must meet minimum size requirements for usability on touch devices.

---

## Requirements

### Requirement 1: Repository Audit

**User Story:** As the site owner, I want a thorough audit of the existing codebase, so that every technical debt item, security vulnerability, and performance bottleneck is documented before any changes are made.

#### Acceptance Criteria

1. THE Build_System SHALL produce an Audit_Report that lists every npm dependency, its current version, its latest stable version, and whether it is used in the production build.
2. WHEN the repository is inspected, THE Audit_Report SHALL identify every file and directory that is not referenced by the production build output and can be safely removed.
3. WHEN the repository is inspected, THE Audit_Report SHALL identify every hardcoded secret or credential present in source files, including EmailJS keys currently stored in `src/js/modules/config.js`.
4. WHEN the repository is inspected, THE Audit_Report SHALL document every missing or misconfigured HTTP security header in the existing `_headers` file.
5. WHEN the repository is inspected, THE Audit_Report SHALL document every WCAG_AA failure found in the existing HTML, CSS, and interactive JavaScript — including missing labels, insufficient color contrast ratios, absent focus indicators, and missing ARIA attributes.
6. WHEN the repository is inspected, THE Audit_Report SHALL record Lighthouse scores for Performance, Accessibility, Best Practices, and SEO against the production URL as a pre-revamp baseline.
7. THE Audit_Report SHALL document every instance of a feature that exists in the UI but whose underlying functionality is broken, incomplete, or simulated.

---

### Requirement 2: Architectural Reengineering

**User Story:** As a developer maintaining the site, I want a modular, clearly structured codebase with strong separation of concerns, so that future changes can be made quickly and safely without touching unrelated code.

#### Acceptance Criteria

1. THE Revamp_Codebase SHALL organize source files into distinct directories: `src/data/` for all factual content, `src/components/` for reusable HTML or JS-rendered UI pieces, `src/styles/` for all CSS, `src/js/` for all JavaScript modules, and `src/assets/` for static assets — with no cross-directory imports that bypass this hierarchy.
2. THE Revamp_Codebase SHALL centralize all factual content (personal details, project data, skill lists, social links, contact information) in a single `src/data/content.js` or equivalent data module that is the sole source of truth for rendered content.
3. THE Revamp_Codebase SHALL define all Design_Tokens in a single `tokens.css` file; no color, spacing, typography, or shadow value may be hard-coded outside that file.
4. WHEN a module is removed from the codebase, THE Build_System SHALL complete the production build without any unused-import warnings or dead-code errors referencing that module.
5. THE Revamp_Codebase SHALL contain no files that are unreferenced by the build graph, the deployment configuration, or the project documentation.
6. WHEN `npm install` is run on a clean machine, THE Build_System SHALL install all dependencies deterministically using the committed lockfile without any integrity errors.
7. THE Revamp_Codebase SHALL include JSDoc type annotations on all exported functions in JavaScript modules to provide in-editor type safety without requiring a TypeScript compilation step.

---

### Requirement 3: Content Preservation

**User Story:** As the site owner, I want every factual detail about me, my projects, and my contact information to remain exactly as it is on the current site, so that visitors always see accurate, unaltered information about me.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL display the name "Pramesh Bhurtel" and the role "Computer Science Student & Creative Content Creator" exactly as they appear in the current site.
2. THE Portfolio_Site SHALL display all five projects with their exact names, descriptions, technology tags, and URLs: Gorkhas Spirit, Portfolio Website, Nepal Premier League S2, ViperHarmonics, and Fire Ninja.
3. THE Portfolio_Site SHALL display the contact email `contact@prameshbhurtel.com.np`, phone number `+977 9846236703`, and location "Kathmandu, Nepal" without alteration.
4. THE Portfolio_Site SHALL display social links pointing to the exact handles: Facebook `pramesh.bhurtel.12`, Instagram `pramesh_bhurtel`, GitHub `Pramesh-Bhurtel`, and LinkedIn `prameshbhurtel`.
5. THE Portfolio_Site SHALL serve the CV file at the path `assets/Pramesh-Bhurtel-Resume.pdf` and the Download CV button SHALL trigger download of that file.
6. THE Portfolio_Site SHALL retain the Google Analytics measurement ID `G-DXRBV7TEVB` in the analytics initialization script.
7. THE Portfolio_Site SHALL retain the canonical URL `https://prameshbhurtel.com.np/`, all Open Graph tags, all Twitter Card tags, and the JSON-LD `Person` and `WebSite` structured data nodes from the current `index.html`.
8. WHEN a content-inventory snapshot test is executed, THE Portfolio_Site build output SHALL contain every factual data item present in the Content_Inventory without modification — covering all names, email addresses, phone numbers, URLs, project titles, project descriptions, social handles, and the CV asset path.

---

### Requirement 4: Complete UI/UX Redesign

**User Story:** As a visitor, I want a visually premium, modern, and cohesive portfolio experience, so that the site makes a strong professional impression without feeling like a generic template.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL present a clear, consistent visual hierarchy across all sections using a typographic scale derived from Design_Tokens, with exactly one `<h1>` element on the page.
2. THE Portfolio_Site SHALL use a refined dark-mode color palette with sufficient contrast ratios: a minimum 4.5:1 ratio for body text and a minimum 3:1 ratio for large text and UI components, as defined in WCAG_AA.
3. THE Portfolio_Site SHALL provide a Hero section, an About section with skills, a Projects section, a Contact section, and a Footer — each with distinct visual identity and clear section boundaries.
4. WHEN a visitor scrolls through the page, THE Portfolio_Site SHALL maintain a consistent visual language (spacing rhythm, color usage, component style) across all sections with no abrupt style breaks.
5. THE Portfolio_Site SHALL avoid overloaded layouts: no section SHALL present more than one primary call-to-action at a time.
6. WHERE the orbit animation is displayed in the Hero section, THE Portfolio_Site SHALL render technology icons (HTML, CSS, JavaScript, Python, CapCut, Canva) orbiting the avatar image with smooth, purposeful motion that does not distract from the primary hero text.
7. THE Portfolio_Site SHALL present the navigation bar with clearly legible link labels, a visible active-state indicator, and a cohesive mobile hamburger menu — with no overlap or clipping of navigation items at any viewport width.
8. THE Portfolio_Site SHALL display the footer with copyright information and secondary social links using the same Design_Token system as the rest of the page.

---

### Requirement 5: Full Responsive Engineering

**User Story:** As a visitor on any device, I want the portfolio to look correct and be fully usable at any screen width, so that I can browse comfortably on a phone, tablet, laptop, or widescreen monitor.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL use fluid typography via CSS `clamp()` for all heading and body font sizes so that text scales smoothly between the minimum viewport (320px) and the maximum viewport (2560px) without overflow or truncation.
2. THE Portfolio_Site SHALL use CSS Grid or Flexbox for all multi-column layouts; no layout SHALL use fixed pixel widths that cause content clipping or horizontal scrolling on viewports narrower than 320px.
3. WHEN the viewport width is less than or equal to 768px, THE Portfolio_Site SHALL collapse the navigation bar into a hamburger menu that is fully operable by touch and keyboard.
4. WHEN the viewport width is less than or equal to 768px, THE Portfolio_Site SHALL stack the Projects cards into a single-column layout with no overlapping or clipped content.
5. THE Portfolio_Site SHALL ensure every Touch_Target (buttons, links, hamburger, form controls) has a minimum tappable area of 44×44 CSS pixels on touch viewports.
6. WHEN measured at any viewport width from 320px to 2560px in a sampled range of at least ten steps, THE Portfolio_Site SHALL produce zero horizontal overflow (i.e., `document.documentElement.scrollWidth` SHALL NOT exceed `window.innerWidth`).
7. THE Portfolio_Site SHALL present images using `srcset` and `sizes` attributes with appropriately sized WebP variants so that no image is downloaded at a resolution more than 1.5× the rendered CSS pixel size.

---

### Requirement 6: Technology and Dependency Upgrades

**User Story:** As a developer, I want all project dependencies at their latest stable versions with no unused packages, so that the project benefits from current security patches and reduced maintenance overhead.

#### Acceptance Criteria

1. THE Build_System SHALL use Vite at the latest stable major version available at the time of the revamp, with its version pinned exactly (not a range) in `package.json`.
2. WHEN `npm audit` is run against the production dependency tree, THE Build_System SHALL report zero high or critical severity vulnerabilities.
3. THE Revamp_Codebase SHALL contain no `node_modules` directory committed to version control; the `.gitignore` SHALL exclude it.
4. THE Revamp_Codebase SHALL include a `package-lock.json` committed to version control so that installs are reproducible.
5. WHEN a new dependency is added to `package.json`, THE Revamp_Codebase SHALL document the dependency's purpose in a comment or in the README so its inclusion is justified.

---

### Requirement 7: Production-Grade Functionality

**User Story:** As the site owner, I want every feature on the site to work correctly in the production build, so that visitors never encounter broken buttons, dead links, or non-functional forms.

#### Acceptance Criteria

1. WHEN a visitor clicks any navigation link, THE Portfolio_Site SHALL smoothly scroll to the corresponding section with no JavaScript errors logged to the browser console.
2. WHEN a visitor clicks the "Download CV" button, THE Portfolio_Site SHALL initiate the download of `assets/Pramesh-Bhurtel-Resume.pdf` without displaying an error overlay or a 404 response.
3. WHEN a visitor submits a valid contact form, THE Portfolio_Site SHALL send the submission via EmailJS and display an accessible success notification within 10 seconds of submission.
4. WHEN EmailJS is unavailable due to network conditions or browser blocking, THE Portfolio_Site SHALL display an accessible error notification that includes the direct contact email `contact@prameshbhurtel.com.np` as a fallback.
5. WHEN the page loads, THE Portfolio_Site SHALL initialize the typing effect in the Hero section, cycling through all phrases defined in the configuration, with no flicker or layout shift caused by the effect.
6. WHEN the page loads, THE Portfolio_Site SHALL initialize the film-grain canvas overlay, the orbit animation, and the custom cursor without throwing JavaScript exceptions.
7. THE Portfolio_Site SHALL fire the Google Analytics `gtag` event on each page view using measurement ID `G-DXRBV7TEVB`.
8. WHEN all internal and external links in the Portfolio_Site build output are tested by an automated link checker, THE Portfolio_Site SHALL report zero broken links (HTTP 4xx or 5xx responses) and zero unreachable anchors.

---

### Requirement 8: Security Hardening

**User Story:** As the site owner, I want the portfolio to be free of security vulnerabilities, so that visitors are not exposed to XSS attacks, data leakage, or other web security risks.

#### Acceptance Criteria

1. THE Revamp_Codebase SHALL store all EmailJS credentials (service ID, template ID, public key) in environment variables and inject them at build time via Vite's `import.meta.env` mechanism; no credential SHALL appear as a string literal in any committed source file.
2. THE Portfolio_Site SHALL set the following HTTP headers via the `_headers` file: `Content-Security-Policy` restricting script and style sources to self and explicitly allowed CDN origins, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` disabling unused browser features.
3. THE Portfolio_Site SHALL use `rel="noopener noreferrer"` on every anchor element that opens in a new tab (`target="_blank"`).
4. THE Revamp_Codebase SHALL contain no use of `innerHTML`, `outerHTML`, or `document.write` with unsanitized dynamic data; DOM manipulation that inserts user-supplied or externally sourced strings SHALL use `textContent` or equivalent safe DOM APIs.
5. WHEN `npm audit --production` is executed, THE Build_System SHALL report zero high or critical vulnerabilities in production dependencies.
6. THE Revamp_Codebase SHALL include a `.env.example` file listing all required environment variable names with placeholder values and documentation comments; the actual `.env` file SHALL be listed in `.gitignore`.

---

### Requirement 9: Performance Optimization

**User Story:** As a visitor on a typical mobile connection, I want the portfolio to load quickly and feel responsive, so that I am not deterred by slow paint times or janky animations.

#### Acceptance Criteria

1. WHEN measured with Lighthouse in a simulated mobile environment against the production build, THE Portfolio_Site SHALL achieve a Performance score of 90 or above.
2. WHEN measured with Lighthouse, THE Portfolio_Site SHALL achieve a Largest Contentful Paint (LCP) of 2.5 seconds or less on mobile.
3. WHEN measured with Lighthouse, THE Portfolio_Site SHALL achieve a Cumulative Layout Shift (CLS) score of 0.1 or less.
4. THE Portfolio_Site SHALL inline or preload the critical CSS required to render above-the-fold content, deferring all non-critical stylesheets.
5. THE Portfolio_Site SHALL defer or dynamically import every JavaScript module that is not required for the initial render of the Hero section.
6. THE Portfolio_Site SHALL apply `loading="lazy"` to all images that are not in the initial viewport and SHALL apply `fetchpriority="high"` to the hero avatar image.
7. THE Build_System SHALL output a production bundle in which all JavaScript and CSS files are minified and all static assets have content-addressed filenames (hashed) for cache busting.
8. THE Portfolio_Site SHALL specify explicit `width` and `height` attributes on all `<img>` elements to prevent layout shifts caused by images loading after the surrounding layout is established.

---

### Requirement 10: SEO and Accessibility

**User Story:** As a visitor using assistive technology or a search engine crawler, I want the portfolio to be fully navigable and correctly indexed, so that everyone can access the site and search engines accurately represent its content.

#### Acceptance Criteria

1. THE Portfolio_Site SHALL contain exactly one `<h1>` element, and all subsequent headings SHALL follow a logical descending order (no heading level SHALL be skipped).
2. THE Portfolio_Site SHALL associate every `<input>` and `<textarea>` element in the contact form with a visible or programmatically linked `<label>` element.
3. THE Portfolio_Site SHALL provide a visible focus indicator on every interactive element (links, buttons, form controls) that meets WCAG_AA's minimum 3:1 contrast ratio against the adjacent background.
4. THE Portfolio_Site SHALL make every interactive element in the navigation, hero buttons, project cards, and contact form reachable and operable by keyboard alone (Tab, Shift+Tab, Enter, Space).
5. WHEN a visitor uses a screen reader, THE Portfolio_Site SHALL announce navigation landmarks (`<nav>`, `<main>`, `<footer>`), section headings, button labels, link labels, and form field names correctly using Semantic_HTML and ARIA attributes where native semantics are insufficient.
6. WHEN the `prefers-reduced-motion: reduce` media query is active, THE Portfolio_Site SHALL suppress all decorative CSS transitions, the orbit animation, the film-grain canvas animation, the typing cursor blink, and any scroll-triggered entrance animations — while keeping all text, images, and interactive controls fully visible and functional.
7. THE Portfolio_Site SHALL retain the `<link rel="canonical">` tag pointing to `https://prameshbhurtel.com.np/`, the `sitemap.xml`, and the `robots.txt` file without modification to their existing content.
8. THE Portfolio_Site SHALL retain all Open Graph meta tags, all Twitter Card meta tags, and the JSON-LD structured data nodes (`Person` and `WebSite`) from the current `index.html` without altering property values.
9. WHEN measured with Lighthouse, THE Portfolio_Site SHALL achieve an Accessibility score of 95 or above and an SEO score of 95 or above.
10. WHEN the HTML output of the production build is validated, THE Portfolio_Site SHALL produce zero errors and zero warnings related to malformed element nesting, duplicate IDs, or missing required attributes.

---

### Requirement 11: Testing and Quality Assurance

**User Story:** As a developer, I want automated and manual tests to cover critical user journeys, content correctness, and cross-browser behavior, so that regressions are caught before deployment.

#### Acceptance Criteria

1. THE Revamp_Codebase SHALL include a `test` script in `package.json` that executes all automated tests in a single non-interactive run (e.g., `vitest --run` or equivalent).
2. WHEN the `test` script is run, THE Build_System SHALL execute a content-inventory snapshot test that verifies every factual data item in the Content_Inventory is present and unaltered in the production build output — covering all names, emails, phone numbers, URLs, project titles and descriptions, social handles, and the CV asset path (correctness property P1).
3. WHEN the `test` script is run, THE Build_System SHALL execute a responsive overflow test that samples at least ten viewport widths from 320px to 2560px and asserts that `document.documentElement.scrollWidth` does not exceed `window.innerWidth` at any sampled width (correctness property P2).
4. WHEN the `test` script is run, THE Build_System SHALL execute a link-integrity test that checks every internal anchor and every external URL present in the production HTML and asserts that none returns an HTTP 4xx or 5xx status code (correctness property P3).
5. WHEN the contact form receives a submission with an empty required field, THE Portfolio_Site SHALL display an inline error message adjacent to the offending field and SHALL NOT call the EmailJS send API (correctness property P4).
6. WHEN the contact form receives a submission with a malformed email address (a string not matching the pattern `[^@]+@[^@]+\.[^@]+`), THE Portfolio_Site SHALL display an inline accessible error on the email field and SHALL NOT call the EmailJS send API (correctness property P4).
7. WHEN the production HTML is parsed, THE Portfolio_Site SHALL contain exactly one `<h1>` element, all `<input>` and `<textarea>` elements SHALL have associated labels, and heading levels SHALL descend without skipping (correctness property P5).
8. WHEN the `build` script completes successfully, THE Build_System SHALL verify that every asset URL referenced in the production HTML and CSS output resolves to a file present in the `dist/` directory with no missing files (correctness property P6).
9. WHEN the `prefers-reduced-motion: reduce` media query is active and the page is rendered, THE Portfolio_Site SHALL apply the `.reduced-motion` class or equivalent mechanism that removes all decorative animation keyframes while keeping every content element visible (correctness property P7).
10. THE Revamp_Codebase SHALL include end-to-end tests for the following critical journeys: navigating to each section, downloading the CV, submitting a valid contact form, and verifying that the 404 page is served for an unrecognized path.

---

### Requirement 12: Production Deployment Readiness

**User Story:** As a developer deploying the site, I want the production build and Cloudflare deployment configuration to be fully functional and reproducible, so that the site can be deployed and re-deployed reliably.

#### Acceptance Criteria

1. WHEN `npm run build` is executed, THE Build_System SHALL complete without errors and produce a `dist/` directory containing `index.html`, `404.html`, all hashed CSS and JS bundles, all image assets, `manifest.json`, `sitemap.xml`, `robots.txt`, and the CV PDF.
2. THE Cloudflare_Deployment configuration in `wrangler.jsonc` SHALL reference the `dist/` directory as the asset source, and the compatibility date and flags SHALL reflect the latest stable Cloudflare Workers runtime at the time of the revamp.
3. THE Portfolio_Site SHALL serve the custom `404.html` page for all unrecognized paths via the `_redirects` file rule `/* /404.html 404`.
4. THE Portfolio_Site SHALL set cache headers for static assets (images, fonts, hashed JS/CSS bundles) with a `Cache-Control` max-age of at least 1 year via the `_headers` file.
5. THE Portfolio_Site SHALL set a `Cache-Control: no-cache` header for `index.html` and `404.html` so that browsers always revalidate the entry points.
6. THE Revamp_Codebase SHALL contain no `console.log` statements, mock data, debug flags, or development-only code paths in the production build output.
7. WHEN the `preview` script is run against the production build, THE Portfolio_Site SHALL load correctly on localhost with all assets resolving, all features functioning, and no JavaScript errors in the browser console.
8. THE Revamp_Codebase SHALL provide a `.env.example` file and document in the README every environment variable required before `npm run build` succeeds, so that a fresh contributor can configure the project without reverse-engineering source files.

---

### Requirement 13: Documentation Cleanup

**User Story:** As a developer onboarding to the project, I want a concise, accurate README and clean repository documentation, so that I can understand the project, set it up, and deploy it without ambiguity.

#### Acceptance Criteria

1. THE Revamp_Codebase SHALL include a `README.md` that covers: project overview, live URL, technology stack, local development setup (prerequisites, `npm install`, environment variable configuration, `npm run dev`), available scripts (`dev`, `build`, `preview`, `test`), and deployment instructions for Cloudflare Workers.
2. THE README SHALL document the purpose and configuration of each environment variable listed in `.env.example`.
3. THE Revamp_Codebase SHALL remove any placeholder, boilerplate, or auto-generated README content that does not accurately describe the Portfolio_Site.
4. WHEN a new developer follows the README setup instructions on a clean machine, THE Build_System SHALL produce a successful development server startup and a successful production build without requiring undocumented steps.
5. THE Revamp_Codebase SHALL include inline comments in `wrangler.jsonc` explaining any non-obvious configuration options (compatibility flags, observability settings).
