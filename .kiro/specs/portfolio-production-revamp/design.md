# Design Document — Portfolio Production Revamp

## Overview

This document defines the full technical design for the production-grade engineering overhaul of Pramesh Bhurtel's personal portfolio site (https://prameshbhurtel.com.np/). The site is a vanilla HTML/CSS/JS single-page application built with Vite 5 and deployed on Cloudflare Workers Assets. The revamp makes no factual content changes — every name, email, phone number, URL, project detail, social handle, and SEO metadata item is preserved exactly. The changes are entirely architectural, security, performance, and quality-related.

The design is organized into ten sections mirroring the phased migration plan. Each section gives enough detail to implement the corresponding phase without ambiguity.

---

## Architecture

### Final Directory Structure

```
Portfolio/
├── src/
│   ├── data/
│   │   └── content.js            ← single source of truth for all factual content
│   ├── components/               ← reusable HTML snippets rendered by JS (future-proofing; currently empty)
│   ├── styles/                   ← renamed from src/css/
│   │   ├── tokens.css
│   │   ├── reset.css
│   │   ├── layout.css
│   │   ├── animations.css
│   │   ├── navigation.css
│   │   ├── hero.css
│   │   ├── sections.css
│   │   ├── components.css
│   │   └── 404.css
│   ├── js/
│   │   ├── app.js
│   │   └── modules/
│   │       ├── config.js         ← reads import.meta.env, no literals
│   │       ├── contact.js
│   │       ├── cursor.js
│   │       ├── dom.js
│   │       ├── download.js
│   │       ├── grains.js
│   │       ├── navigation.js
│   │       ├── orbit.js
│   │       ├── qol.js
│   │       ├── scroll.js
│   │       ├── toast.js
│   │       └── typing.js
│   └── assets/                   ← symlink or copy from root assets/ during build
├── assets/                       ← original static assets (images + PDF)
│   ├── images/                   ← existing WebP/PNG files; unchanged
│   └── Pramesh-Bhurtel-Resume.pdf
├── tests/
│   ├── unit/
│   │   ├── contact.test.js       ← P4 form validation PBT
│   │   └── content.test.js       ← P1 content snapshot
│   ├── integration/
│   │   ├── build-integrity.test.js  ← P5 HTML structure + P6 asset integrity
│   │   ├── links.test.js            ← P3 link integrity
│   │   └── reduced-motion.test.js   ← P7 CSS static analysis
│   └── e2e/
│       ├── navigation.spec.js
│       ├── cv-download.spec.js
│       ├── contact-form.spec.js
│       ├── overflow.spec.js         ← P2 responsive overflow
│       └── 404.spec.js
├── index.html
├── 404.html
├── manifest.json
├── sitemap.xml
├── robots.txt
├── _headers
├── _redirects
├── vite.config.js
├── wrangler.jsonc
├── package.json
├── package-lock.json
├── .env                          ← gitignored; real credentials
├── .env.example                  ← committed; placeholder values
├── .gitignore
└── README.md
```

### Module Dependency Graph

```
app.js
  ├── dom.js            (pure utilities, no imports)
  ├── config.js         (reads import.meta.env; no DOM)
  ├── typing.js         → dom.js, config.js
  ├── grains.js         → dom.js
  ├── orbit.js          → dom.js
  ├── navigation.js     → dom.js
  ├── scroll.js         → dom.js
  ├── contact.js        → dom.js, toast.js, config.js
  ├── download.js       → dom.js, toast.js
  ├── cursor.js         → dom.js
  ├── qol.js            → dom.js
  └── toast.js          (no imports; self-bootstrapping)

src/data/content.js     (no imports; pure data object)
  consumed by:
    ├── config.js       (typing phrases, emailjs shape)
    └── tests/unit/     (content inventory for P1)
```

No cross-layer imports: `src/data/` has no DOM references; `src/js/modules/` have no direct content literals.

### Build Pipeline

```
Vite 5 (latest stable, e.g. 5.4.x pinned exactly)
  Inputs:  index.html, 404.html
  Env:     .env → VITE_EMAILJS_SERVICE_ID / TEMPLATE_ID / PUBLIC_KEY → import.meta.env.*
  Outputs: dist/
    ├── index.html         (no-cache)
    ├── 404.html           (no-cache)
    ├── assets/[hash].js   (1yr cache; hashed filenames)
    ├── assets/[hash].css  (1yr cache; hashed filenames)
    ├── assets/images/*    (1yr cache; unchanged filenames — Vite copies)
    ├── assets/Pramesh-Bhurtel-Resume.pdf
    ├── manifest.json
    ├── sitemap.xml
    └── robots.txt

vite.config.js additions:
  - assetsInlineLimit: 0 (never inline PDFs or images as data URIs)
  - build.cssCodeSplit: false (single CSS bundle for simpler critical-path control)
  - build.rollupOptions.input: { main: './index.html', notFound: './404.html' }
  - build.rollupOptions.output.assetFileNames: 'assets/[name]-[hash][extname]'
  - static asset copying: manifest.json, sitemap.xml, robots.txt via vite-plugin-static-copy
    (or placed in a /public/ directory, which Vite copies automatically)
```

### Deployment Pipeline

```
npm run build  →  dist/
wrangler deploy  →  Cloudflare Workers Assets
  ├── wrangler.jsonc: assets.directory = "dist"
  ├── _headers:  embedded in dist (Vite copies from public/)
  └── _redirects: embedded in dist (Vite copies from public/)

Environment variables at deploy time:
  - Set VITE_* vars in Cloudflare Workers dashboard (or CI secrets)
  - Vite replaces them at build time; no runtime secret exposure
```

---

## Components and Interfaces

### Navigation

**HTML structure**
```html
<header id="navbar" role="banner">
  <nav class="nav-container" aria-label="Main navigation">
    <a href="#" id="site-logo" class="logo" aria-label="Go to top">Pramesh Bhurtel</a>
    <button class="hamburger" id="hamburger"
            aria-label="Toggle navigation menu"
            aria-expanded="false"
            aria-controls="nav-menu">
      <span aria-hidden="true"></span>
      <span aria-hidden="true"></span>
      <span aria-hidden="true"></span>
    </button>
    <ul class="nav-menu" id="nav-menu" role="list">
      <li><a href="#home"     class="nav-link active">Home</a></li>
      <li><a href="#about"    class="nav-link">About</a></li>
      <li><a href="#projects" class="nav-link">Projects</a></li>
      <li><a href="#contact"  class="nav-link">Contact</a></li>
    </ul>
  </nav>
</header>
```

**JS responsibilities (`navigation.js`):** hamburger toggle with `aria-expanded`, focus trap in mobile menu, `Escape` closes menu, IntersectionObserver active-link highlighting, scroll-based `.scrolled` class on `#navbar`.

**CSS files:** `navigation.css` for all nav rules; tokens for colors, spacing, transitions.

### Hero Section

**HTML structure**
```html
<section id="home" class="hero" aria-labelledby="hero-heading">
  <div class="container">
    <div class="hero-content">
      <div class="hero-text">
        <p class="greeting">Hello, I'm Pramesh Bhurtel</p>
        <h1 id="hero-heading" class="hero-title">
          <span id="typing-text" aria-live="off">Computer Science</span>
          <span class="cursor" aria-hidden="true">|</span>
        </h1>
        <p class="hero-subtitle">Computer Science Student &amp; Creative Content Creator</p>
        <p class="hero-quote">Expanding skills and discovering new ways to innovate</p>
        <div class="hero-buttons">
          <button id="download-cv-btn" class="glow-genz-button"
                  aria-label="Download my CV as PDF">Download CV</button>
          <!-- hidden real link; JS triggers click -->
          <a id="cv-download-link" href="assets/Pramesh-Bhurtel-Resume.pdf"
             download aria-hidden="true" tabindex="-1"></a>
        </div>
        <div class="hero-social" aria-label="Social media links">
          <!-- four social anchors: Facebook, Instagram, GitHub, LinkedIn -->
          <!-- each: target="_blank" rel="noopener noreferrer" aria-label="[Platform]" -->
        </div>
      </div>
      <div class="hero-visual">
        <div class="avatar-container">
          <div class="sun-core">
            <picture>
              <source srcset="assets/images/img-400.webp 400w,
                              assets/images/img-800.webp 800w"
                      sizes="(max-width: 480px) 400px, 800px"
                      type="image/webp">
              <img src="assets/images/img-800.webp"
                   alt="Pramesh Bhurtel"
                   width="400" height="400"
                   fetchpriority="high" decoding="sync">
            </picture>
          </div>
          <!-- 6 orbit-wrapper divs: HTML, CSS, JS, Python, CapCut, Canva -->
        </div>
      </div>
    </div>
  </div>
</section>
```

**JS responsibilities:** `typing.js` (cycling phrases from `Config.phrases`), `orbit.js` (orbital animations), `cursor.js` (custom cursor), `grains.js` (canvas grain overlay).

**CSS files:** `hero.css` for section-specific layout; `animations.css` for keyframes.

### About / Skills Section

**HTML structure**
```html
<section id="about" class="section" aria-labelledby="about-heading">
  <div class="container">
    <h2 id="about-heading" class="section-title">About Me</h2>
    <div class="about-content">
      <div class="about-text slide-in-left">
        <p>I'm Pramesh, a passionate student driven by curiosity across technology,
           sports, and marketing. From programming and cybersecurity to creative fan
           engagement, I love blending innovation with strategy. My goal is to keep
           learning, build meaningful projects, and create lasting impact through
           tech and community.</p>
        <div class="skills">
          <h3>Skills &amp; Technologies</h3>
          <div class="skills-grid" role="list" aria-label="Skills">
            <span class="skill-tag" role="listitem">HTML</span>
            <span class="skill-tag" role="listitem">CSS</span>
            <span class="skill-tag" role="listitem">JavaScript</span>
            <span class="skill-tag" role="listitem">Python</span>
            <span class="skill-tag" role="listitem">CapCut</span>
            <span class="skill-tag" role="listitem">Canva</span>
          </div>
        </div>
      </div>
      <div class="about-visual slide-in-right" aria-hidden="true">
        <!-- decorative code-animation block; aria-hidden -->
      </div>
    </div>
  </div>
</section>
```

**JS responsibilities:** `scroll.js` triggers `.revealed` / `.visible` classes via IntersectionObserver.

**CSS files:** `sections.css`.

### Projects Section

**HTML structure**
```html
<section id="projects" class="section" aria-labelledby="projects-heading">
  <div class="container">
    <h2 id="projects-heading" class="section-title">My Projects &amp; Experiences</h2>
    <div class="projects-grid slide-in-up">
      <!-- for each of the 5 projects: -->
      <article class="project-card">
        <div class="project-image">
          <picture>
            <source srcset="…" sizes="…" type="image/webp">
            <img src="…" alt="[Project Name]"
                 width="600" height="400"
                 loading="lazy" decoding="async">
          </picture>
        </div>
        <div class="project-content">
          <h3>[Project Name]</h3>
          <p>[Description]</p>
          <div class="project-tech" aria-label="Technologies">
            <span>[Tag]</span>…
          </div>
          <!-- optional project-links; each: target="_blank" rel="noopener noreferrer" -->
        </div>
      </article>
    </div>
  </div>
</section>
```

All five projects: Gorkhas Spirit, Portfolio Website, Nepal Premier League S2, ViperHarmonics, Fire Ninja — exact names, descriptions, tech tags, and URLs preserved from current HTML.

**CSS files:** `sections.css`, `components.css` (project-card styles).

### Contact Section

**HTML structure**
```html
<section id="contact" class="section" aria-labelledby="contact-heading">
  <div class="container">
    <h2 id="contact-heading" class="section-title">Get In Touch</h2>
    <div class="contact-content">
      <div class="contact-info slide-in-left">
        <!-- contact-item: email mailto:contact@prameshbhurtel.com.np -->
        <!-- contact-item: phone tel:+9779846236703 -->
        <!-- contact-item: location link to Google Maps Kathmandu Nepal -->
        <!-- social-links: same 4 social anchors -->
      </div>
      <div class="contact-form-wrapper slide-in-right">
        <form id="contact-form" novalidate aria-label="Contact form">
          <div class="form-group">
            <label for="name">Name <span aria-hidden="true">*</span></label>
            <input id="name" name="name" type="text"
                   autocomplete="name" required
                   aria-required="true"
                   aria-describedby="name-error">
            <span id="name-error" class="field-error" role="alert" aria-live="assertive"></span>
          </div>
          <div class="form-group">
            <label for="email">Email <span aria-hidden="true">*</span></label>
            <input id="email" name="email" type="email"
                   autocomplete="email" required
                   aria-required="true"
                   aria-describedby="email-error">
            <span id="email-error" class="field-error" role="alert" aria-live="assertive"></span>
          </div>
          <div class="form-group">
            <label for="message">Message <span aria-hidden="true">*</span></label>
            <textarea id="message" name="message" rows="5"
                      required aria-required="true"
                      aria-describedby="message-error"></textarea>
            <span id="message-error" class="field-error" role="alert" aria-live="assertive"></span>
          </div>
          <button type="submit" class="glow-genz-button">Send Message</button>
        </form>
      </div>
    </div>
  </div>
</section>
```

Improvement over current: each field now has an explicit `<label for>`, a dedicated `<span role="alert">` for inline errors (not just toast), and `aria-describedby` wiring.

**JS responsibilities (`contact.js`):** validate on blur and submit; block EmailJS send on invalid; show inline error text in the `field-error` spans; on EmailJS failure, toast includes `contact@prameshbhurtel.com.np` as fallback.

### Footer

**HTML structure**
```html
<footer class="footer" role="contentinfo">
  <div class="container">
    <div class="footer-content">
      <p class="footer-copy">
        &copy; <span id="footer-year"></span> Pramesh Bhurtel. All rights reserved.
      </p>
      <div class="footer-social" aria-label="Social links">
        <!-- same 4 social anchors; target="_blank" rel="noopener noreferrer" -->
      </div>
    </div>
  </div>
</footer>
```

`qol.js` sets `#footer-year` via `textContent`.

**CSS files:** `sections.css` (footer rules), tokens for spacing and color.

### CV Download Overlay

Existing pattern preserved. The `#download-overlay` element is a visually styled progress overlay; `download.js` triggers it, waits 700 ms, clicks the hidden `#cv-download-link`, then hides the overlay. No `innerHTML` with dynamic data used.

### Toast System

`toast.js` creates its container dynamically, inserts `<span>${message}</span>` using `textContent` (not `innerHTML`). Current code uses `innerHTML` for icon SVGs which are static string literals — these are acceptable as they contain no user-supplied data. The fallback error message for EmailJS failure includes the literal string `contact@prameshbhurtel.com.np`.

---

## Data Models

### `src/data/content.js`

```js
/**
 * @typedef {Object} SocialLink
 * @property {string} platform  - e.g. 'Facebook'
 * @property {string} handle    - e.g. 'pramesh.bhurtel.12'
 * @property {string} url       - full HTTPS URL
 * @property {string} ariaLabel - accessible label for screen readers
 */

/**
 * @typedef {Object} Project
 * @property {string}   title
 * @property {string}   description
 * @property {string[]} tech        - technology/platform tags
 * @property {{ label: string, url: string }[]} links  - external project links (may be empty)
 * @property {{ src: string, srcset: string, sizes: string, alt: string, width: number, height: number }} image
 */

/**
 * @typedef {Object} ContactInfo
 * @property {string} email
 * @property {string} phone
 * @property {string} location
 * @property {string} locationMapUrl
 */

/**
 * @typedef {Object} SeoData
 * @property {string} canonicalUrl
 * @property {string} analyticsId
 * @property {string} ogImage
 * @property {string} twitterHandle
 */

/**
 * @typedef {Object} EmailJsConfig
 * @property {string} serviceId   - injected from import.meta.env at runtime
 * @property {string} templateId
 * @property {string} publicKey
 */

/**
 * @typedef {Object} TypingConfig
 * @property {number}   speed             - ms per character while typing
 * @property {number}   deletingSpeed     - ms per character while deleting
 * @property {number}   pauseBeforeDelete - ms pause after full phrase displayed
 * @property {number}   pauseBeforeNext   - ms pause before typing next phrase
 * @property {string[]} phrases
 */

export const content = {
  /** @type {string} */
  name: 'Pramesh Bhurtel',
  /** @type {string} */
  role: 'Computer Science Student & Creative Content Creator',
  /** @type {string} */
  bio: "I'm Pramesh, a passionate student driven by curiosity across technology, sports, and marketing. From programming and cybersecurity to creative fan engagement, I love blending innovation with strategy. My goal is to keep learning, build meaningful projects, and create lasting impact through tech and community.",
  /** @type {string[]} */
  skills: ['HTML', 'CSS', 'JavaScript', 'Python', 'CapCut', 'Canva'],
  /** @type {SocialLink[]} */
  socials: [
    { platform: 'Facebook',  handle: 'pramesh.bhurtel.12', url: 'https://www.facebook.com/pramesh.bhurtel.12', ariaLabel: 'Facebook' },
    { platform: 'Instagram', handle: 'pramesh_bhurtel',    url: 'https://www.instagram.com/pramesh_bhurtel/',   ariaLabel: 'Instagram' },
    { platform: 'GitHub',    handle: 'Pramesh-Bhurtel',    url: 'https://github.com/Pramesh-Bhurtel',           ariaLabel: 'GitHub' },
    { platform: 'LinkedIn',  handle: 'prameshbhurtel',     url: 'https://www.linkedin.com/in/prameshbhurtel/',  ariaLabel: 'LinkedIn' },
  ],
  /** @type {ContactInfo} */
  contact: {
    email:          'contact@prameshbhurtel.com.np',
    phone:          '+977 9846236703',
    location:       'Kathmandu, Nepal',
    locationMapUrl: 'https://www.google.com/maps/search/?api=1&query=Kathmandu%2C+Nepal',
  },
  /** @type {Project[]} */
  projects: [
    {
      title: 'Gorkhas Spirit',
      description: 'A dedicated social media hub for Kathmandu Gorkhas, built to unite fans through engaging content, match updates, and interactive campaigns.',
      tech: ['Facebook', 'Instagram', 'TikTok', 'Canva', 'CapCut'],
      links: [
        { label: 'Facebook',  url: 'https://www.facebook.com/gorkhas.spirit' },
        { label: 'Instagram', url: 'https://www.instagram.com/gorkhas.spirit' },
        { label: 'TikTok',    url: 'https://www.tiktok.com/@gorkhas.spirit' },
      ],
      image: {
        src:    'assets/images/gorkhas.spirit.webp',
        srcset: 'assets/images/gorkhas.spirit-400.webp 400w, assets/images/gorkhas.spirit.webp 800w',
        sizes:  '(max-width: 480px) 400px, (max-width: 1024px) 600px, 800px',
        alt:    'Gorkhas Spirit',
        width:  600, height: 400,
      },
    },
    {
      title: 'Portfolio Website',
      description: 'A modern, responsive portfolio website designed to highlight projects, skills, and achievements with smooth animations and clean layout.',
      tech: ['HTML', 'CSS', 'JavaScript'],
      links: [
        { label: 'Source Code', url: 'https://github.com/Pramesh-Bhurtel/Portfolio' },
      ],
      image: {
        src:    'assets/images/pf.webp',
        srcset: 'assets/images/pf-400.webp 400w, assets/images/pf.webp 800w',
        sizes:  '(max-width: 480px) 400px, (max-width: 1024px) 600px, 800px',
        alt:    'Portfolio Website',
        width:  600, height: 400,
      },
    },
    {
      title: 'Nepal Premier League S2',
      description: 'Box Office Volunteer during the Nepal Premier League. Handled ticket sales, crowd coordination, and customer queries during match days.',
      tech: ['Khalti Events', 'Empowerment Hub'],
      links: [],
      image: {
        src:    'assets/images/box.office.webp',
        srcset: 'assets/images/box.office-400.webp 400w, assets/images/box.office.webp 800w',
        sizes:  '(max-width: 480px) 400px, (max-width: 1024px) 600px, 800px',
        alt:    'Nepal Premier League S2',
        width:  600, height: 400,
      },
    },
    {
      title: 'ViperHarmonics',
      description: 'A high-fidelity digital harmonium featuring real-time audio synthesis, MIDI support, and a professional QR-based notation sharing system.',
      tech: ['Web Audio API', 'JavaScript', 'CSS3', 'MIDI'],
      links: [
        { label: 'Live Demo',    url: 'https://pramesh-bhurtel.github.io/ViperHarmonics/' },
        { label: 'Source Code',  url: 'https://github.com/Pramesh-Bhurtel/ViperHarmonics' },
      ],
      image: {
        src:    'assets/images/ViperHarmonics.webp',
        srcset: 'assets/images/ViperHarmonics-400.webp 400w, assets/images/ViperHarmonics.webp 512w',
        sizes:  '(max-width: 480px) 400px, 512px',
        alt:    'ViperHarmonics',
        width:  600, height: 400,
      },
    },
    {
      title: 'Fire Ninja',
      description: 'A blazing arcade slash game where you slice fireballs, dodge bombs, and unleash the ultimate Fire Nova with smooth physics.',
      tech: ['HTML5 Canvas', 'JavaScript', 'CSS3'],
      links: [
        { label: 'Play Game',   url: 'https://pramesh-bhurtel.github.io/fire-ninja/' },
        { label: 'Source Code', url: 'https://github.com/Pramesh-Bhurtel/fire-ninja' },
      ],
      image: {
        src:    'assets/images/fire_ninja.webp',
        srcset: 'assets/images/fire_ninja-400.webp 400w, assets/images/fire_ninja.webp 800w',
        sizes:  '(max-width: 480px) 400px, (max-width: 1024px) 600px, 800px',
        alt:    'Fire Ninja',
        width:  600, height: 400,
      },
    },
  ],
  /** @type {SeoData} */
  seo: {
    canonicalUrl:    'https://prameshbhurtel.com.np/',
    analyticsId:     'G-DXRBV7TEVB',
    ogImage:         'https://prameshbhurtel.com.np/assets/images/thumbnail.png',
    twitterHandle:   '@pramesh_bhurtel',
  },
  /** @type {TypingConfig} */
  typing: {
    speed:             100,
    deletingSpeed:     50,
    pauseBeforeDelete: 2000,
    pauseBeforeNext:   500,
    phrases: ['Tech Enthusiast', 'Student', 'Problem Solver', 'Code Explorer', 'AI Explorer', 'Innovator'],
  },
  cvPath: 'assets/Pramesh-Bhurtel-Resume.pdf',
};
```

`content.js` has zero DOM references, zero `import` statements, and exports a single named `content` object. It is consumed by:
- `config.js` (re-exports `typing` and EmailJS shape, reads env vars)
- Tests (P1 snapshot: compare `content` values against `dist/index.html`)

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Content inventory round-trip

*For any* factual data item present in `src/data/content.js` (names, email, phone, URLs, project titles, project descriptions, skill labels, social handles, CV path), the string representation of that item SHALL appear in the production `dist/index.html` output without alteration.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 3.8, 11.2**

### Property 2: Zero horizontal overflow across all viewport widths

*For any* viewport width sampled in the range 320px–2560px (minimum 10 steps), `document.documentElement.scrollWidth` SHALL NOT exceed `window.innerWidth` after page load and layout stabilization.

**Validates: Requirements 5.6, 11.3**

### Property 3: All links in production output return non-error HTTP status

*For any* URL present in an `href` or `src` attribute in `dist/index.html` and `dist/404.html`, the HTTP response status SHALL NOT be 4xx or 5xx; internal `#anchor` hrefs SHALL resolve to an element with the matching `id` attribute.

**Validates: Requirements 7.8, 11.4**

### Property 4: Contact form validation blocks sends for all invalid inputs

*For any* combination of form field values where at least one required field is empty, all-whitespace, or the email field contains a string not matching `[^\s@]+@[^\s@]+\.[^\s@]+`, submitting the form SHALL NOT invoke `emailjs.sendForm` and SHALL display at least one inline error message in the form's corresponding `field-error` element.

**Validates: Requirements 11.5, 11.6**

### Property 5: HTML structure invariants hold in every production build

*For any* production build output, `dist/index.html` SHALL contain exactly one `<h1>` element, all heading levels SHALL descend without skipping (no `h3` following an `h1` without an `h2`), and every `<input>` and `<textarea>` element SHALL have an associated `<label>` (via `for`/`id` matching or `aria-label`).

**Validates: Requirements 10.1, 10.2, 11.7**

### Property 6: Build output asset integrity

*For any* URL referenced in `href`, `src`, `srcset`, or `url()` within `dist/index.html`, `dist/404.html`, or any CSS file in `dist/`, that URL SHALL resolve to a file present in the `dist/` directory (for relative/root-relative paths) or be a known external origin (Google Fonts, CDN, analytics). No local asset reference SHALL produce a file-not-found condition.

**Validates: Requirements 12.1, 11.8**

### Property 7: Reduced-motion guards suppress all decorative animations

*For any* CSS keyframe animation or transition rule applied to a decorative element (orbit wrappers, grain canvas, cursor follower, scroll-triggered entrance, typing cursor blink), a corresponding `@media (prefers-reduced-motion: reduce)` block SHALL either remove or override that animation to `animation: none` / `transition: none`. Content elements (text, images, interactive controls) SHALL remain visible with `opacity: 1` and `transform: none` when the reduced-motion preference is active.

**Validates: Requirements 10.6, 11.9**

---

## Error Handling

### JavaScript Module Errors

The existing `safeInit` wrapper in `app.js` catches per-module initialization failures and logs to `console.error`. This is preserved. In the production build, `console.log` calls are stripped; `console.error` is retained for real error reporting.

### EmailJS Failure

`contact.js` catches EmailJS errors (network failure, service unavailable, browser blocking). The `showError` toast message explicitly includes the fallback contact string: `"Failed to send message. Please email contact@prameshbhurtel.com.np directly."`. Inline `field-error` spans are updated for validation failures before any network call is attempted.

### Image Load Failure

The global error capture in `app.js` replaces broken `<img>` `src` with an inline SVG placeholder. The SVG is a static string literal (no user data), so `innerHTML` assignment is safe per R8.4.

The `src` replacement uses `e.target.src = '...'` (a property assignment), not `innerHTML`. The placeholder SVG value itself is a static string — no dynamic input concatenated into it.

### Form Validation Error Display

Each required field has a dedicated `<span id="[field]-error" class="field-error" role="alert" aria-live="assertive">` element. `contact.js` sets and clears these via `textContent` only. The current error class-toggle approach is extended to populate the error span with a human-readable message.

### Unhandled Promise Rejections

The existing `window.addEventListener('unhandledrejection', ...)` handler in `app.js` shows a generic error toast. This is preserved.

### 404 Handling

The `_redirects` rule `/* /404.html 404` is preserved unchanged. The fallback routing script in `index.html` `<head>` redirects unrecognized paths client-side before the Worker serves an asset — this is preserved as-is.

---

## Testing Strategy

### Test Framework Selection

| Layer | Tool | Rationale |
|---|---|---|
| Unit / Integration | Vitest + jsdom | Zero-config with Vite; fast; sufficient for DOM-free logic and HTML parse tests |
| Property-based | fast-check (npm package) | Well-maintained, TypeScript-friendly, works inside Vitest |
| E2E | Playwright | Real browser required for P2 overflow and P7 rendered reduced-motion checks; also covers R11.10 e2e journeys |

PBT applies to this feature because:
- P1 iterates over a data inventory that could vary in size/order
- P4 validates a pure string-matching function over an infinite input space
- P7 applies a universal rule to all CSS animation declarations

PBT does NOT apply to: Lighthouse scores (P9/P10, smoke), npm audit (smoke), build completion (smoke), or any infrastructure/rendering checks where iteration doesn't add value.

### Test File Locations and Implementations

#### P1 — Content Inventory Snapshot (`tests/unit/content.test.js`)

```js
// Reads dist/index.html after build, verifies every content.js item appears as a substring.
// Uses Vitest; no browser required.
// Runs against: dist/index.html (must run after `npm run build`)

import { readFileSync } from 'fs';
import { content } from '../../src/data/content.js';
import { describe, it, expect } from 'vitest';

const html = readFileSync('dist/index.html', 'utf8');

describe('P1: Content inventory round-trip', () => {
  it('contains the owner name', () => expect(html).toContain(content.name));
  it('contains the contact email', () => expect(html).toContain(content.contact.email));
  it('contains the phone number', () => expect(html).toContain(content.contact.phone));
  it('contains the location', () => expect(html).toContain(content.contact.location));
  it('contains the CV path', () => expect(html).toContain(content.cvPath));
  content.projects.forEach(p => {
    it(`contains project title: ${p.title}`, () => expect(html).toContain(p.title));
    it(`contains project description fragment: ${p.title}`, () =>
      expect(html).toContain(p.description.slice(0, 40)));
  });
  content.socials.forEach(s => {
    it(`contains social URL: ${s.platform}`, () => expect(html).toContain(s.url));
  });
  content.skills.forEach(skill => {
    it(`contains skill: ${skill}`, () => expect(html).toContain(skill));
  });
  it('contains GA measurement ID', () => expect(html).toContain(content.seo.analyticsId));
  it('contains canonical URL', () => expect(html).toContain(content.seo.canonicalUrl));
});
```

#### P4 — Contact Form Validation PBT (`tests/unit/contact.test.js`)

```js
// Tests the pure validateField / validateEmail logic extracted from contact.js.
// fast-check generates arbitrary strings.

import { fc } from 'fast-check';          // ^3.x pinned exactly
import { isValidEmail, isNonEmpty } from '../../src/js/modules/contact.js'; // exported helpers

describe('P4: Contact form validation — email', () => {
  it('accepts strings matching the email pattern', () => {
    fc.assert(fc.property(
      fc.emailAddress(),           // fast-check's built-in generator
      (email) => isValidEmail(email) === true
    ), { numRuns: 200 });
  });

  it('rejects strings without @ or domain', () => {
    fc.assert(fc.property(
      fc.string().filter(s => !s.includes('@') || s.split('@').length !== 2),
      (s) => isValidEmail(s) === false
    ), { numRuns: 200 });
  });
});

describe('P4: Contact form validation — empty / whitespace', () => {
  it('rejects all-whitespace strings as non-empty', () => {
    fc.assert(fc.property(
      fc.string({ minLength: 0 }).map(s => s.replace(/[^\s]/g, ' ')),
      (ws) => isNonEmpty(ws) === false
    ), { numRuns: 200 });
  });

  it('accepts non-whitespace strings as non-empty', () => {
    fc.assert(fc.property(
      fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
      (s) => isNonEmpty(s) === true
    ), { numRuns: 200 });
  });
});

// Feature: portfolio-production-revamp, Property 4: Contact form validation blocks sends for all invalid inputs
```

`isValidEmail` and `isNonEmpty` must be exported from `contact.js` as named pure functions so they can be tested in isolation without a DOM.

#### P5 — HTML Structure (`tests/integration/build-integrity.test.js`)

```js
import { readFileSync } from 'fs';
import { JSDOM } from 'jsdom';

const html = readFileSync('dist/index.html', 'utf8');
const { document } = new JSDOM(html).window;

describe('P5: HTML structure invariants', () => {
  it('has exactly one h1', () => {
    expect(document.querySelectorAll('h1').length).toBe(1);
  });

  it('has no skipped heading levels', () => {
    const levels = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
      .map(el => parseInt(el.tagName[1]));
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    }
  });

  it('every input/textarea has an associated label', () => {
    document.querySelectorAll('input, textarea').forEach(el => {
      const hasLabel = el.id && document.querySelector(`label[for="${el.id}"]`);
      const hasAriaLabel = el.getAttribute('aria-label');
      expect(hasLabel || hasAriaLabel).toBeTruthy();
    });
  });
});
```

#### P6 — Build Asset Integrity (`tests/integration/build-integrity.test.js`, continued)

```js
import { existsSync } from 'fs';
import { resolve } from 'path';

describe('P6: Build asset integrity', () => {
  it('every local asset URL in HTML resolves to a file in dist/', () => {
    const srcMatches = [...html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)];
    srcMatches.forEach(([, path]) => {
      expect(existsSync(resolve('dist', path)),
        `Missing: dist/${path}`).toBe(true);
    });
  });
});
```

#### P3 — Link Integrity (`tests/integration/links.test.js`)

```js
// Uses node fetch (Node 18+ built-in) to HEAD each external URL.
// Marks test as slow; excluded from --run by default; run separately in CI.
// Internal #anchor hrefs checked via JSDOM getElementById.

describe('P3: Link integrity', () => {
  it('all external links return non-4xx/5xx', async () => {
    // extract hrefs, filter external (https://), HEAD each, assert < 400
  }, 60_000);

  it('all anchor hrefs resolve to an element', () => {
    // filter href="#...", assert document.getElementById(id) !== null
  });
});
```

#### P7 — Reduced-Motion CSS Static Analysis (`tests/integration/reduced-motion.test.js`)

```js
// Parse CSS files in dist/, collect all animation-name and @keyframes references.
// Assert each has a corresponding @media (prefers-reduced-motion: reduce) override.

describe('P7: Reduced-motion guards', () => {
  it('every animation declaration has a reduced-motion override', () => {
    // read all dist/*.css, parse with postcss or regex
    // collect animatedSelectors = selectors with animation: or transition: rules (non-transform)
    // collect reducedGuards = selectors inside @media (prefers-reduced-motion: reduce)
    // assert animatedSelectors ⊆ reducedGuards ∪ body.reduced-motion rules
  });
});
```

#### P2 — Responsive Overflow (`tests/e2e/overflow.spec.js`)

```js
// Playwright test; requires a running preview server or the build output served locally.
import { test, expect } from '@playwright/test';

const viewports = [320, 375, 414, 480, 640, 768, 1024, 1280, 1440, 1920, 2560];

for (const width of viewports) {
  test(`P2: no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('http://localhost:4173');
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
// Feature: portfolio-production-revamp, Property 2: Zero horizontal overflow across all viewport widths
```

#### E2E Journeys (`tests/e2e/`)

| File | Scenario |
|---|---|
| `navigation.spec.js` | Click each nav link; assert section scrolls into view |
| `cv-download.spec.js` | Click Download CV; assert download is initiated |
| `contact-form.spec.js` | Submit valid form with mocked EmailJS; assert success toast. Submit blank form; assert error messages shown and no network call. |
| `404.spec.js` | Navigate to `/nonexistent`; assert 404 page content rendered |

### `package.json` Test Scripts

```json
{
  "scripts": {
    "dev":     "vite",
    "build":   "vite build",
    "preview": "vite preview",
    "test":    "vitest --run",
    "test:e2e": "playwright test",
    "test:all": "npm run test && npm run test:e2e"
  }
}
```

---

## CSS / Design System

### Token Structure (expanded `tokens.css`)

New additions to the existing token set:

```css
:root {
  /* --- Fluid Typography --- */
  --text-h1:      clamp(2.5rem,  5vw + 1rem, 4.5rem);
  --text-h2:      clamp(1.75rem, 3vw + 0.5rem, 2.5rem);
  --text-h3:      clamp(1.25rem, 2vw + 0.25rem, 1.75rem);
  --text-h4:      clamp(1.125rem, 1.5vw + 0.25rem, 1.375rem);
  --text-body:    clamp(0.9375rem, 1vw + 0.25rem, 1.0625rem);
  --text-small:   clamp(0.75rem,  0.75vw + 0.25rem, 0.875rem);
  --text-caption: clamp(0.6875rem, 0.5vw + 0.25rem, 0.75rem);
  --text-mono:    clamp(0.8125rem, 0.75vw + 0.25rem, 0.9375rem);

  /* --- Touch target --- */
  --touch-target: 2.75rem;   /* 44px at 16px base — WCAG minimum */

  /* --- Z-index scale --- */
  --z-canvas:  -1;
  --z-base:     0;
  --z-card:     1;
  --z-sticky:  10;
  --z-nav:    100;
  --z-overlay:200;
  --z-toast:  300;
  --z-cursor: 400;

  /* --- All existing tokens preserved exactly --- */
  /* (bg, text, accent, card, shadow, border, glass, font, transition, radius, space tokens unchanged) */
}
```

### Typography Scale Usage

```
h1  → var(--text-h1)   : hero-title
h2  → var(--text-h2)   : section-title
h3  → var(--text-h3)   : project card titles, skills heading
h4  → var(--text-h4)   : (reserved; not currently used)
body → var(--text-body) : all paragraph text
small/caption → var(--text-small), var(--text-caption)
mono → var(--text-mono) : code-animation block, JetBrains Mono
```

### Color Usage Guidelines

| Token | Used for |
|---|---|
| `--bg-1` | `<body>` background, section background |
| `--bg-2` | Navbar background (scrolled), footer background |
| `--text` | Primary body text, headings |
| `--text-secondary` | Paragraph text in cards and contact info |
| `--muted` | Placeholder text, metadata text |
| `--accent` | CTA buttons, active nav link, section underline, hover highlights |
| `--accent-2` | Gradient end-stop, pressed-state accent |
| `--accent-glow` | Box-shadow glow on interactive elements |
| `--card` | Project card background |
| `--card-2` | Skill tags, orbit icon backgrounds |
| `--border-subtle` | Dividers, card borders |
| `--border-accent` | Active-state ring on focused interactive elements |
| `--glass-bg` | Navbar glass background |
| `--glass-border` | Navbar glass border |

### Animation System and Reduced-Motion Pattern

Every CSS animation or transition that is decorative MUST follow this pattern:

```css
/* Default: animation enabled */
.orbit-wrapper {
  animation: universal-orbit 20s linear infinite;
}

/* Reduced motion: disable */
@media (prefers-reduced-motion: reduce) {
  .orbit-wrapper {
    animation: none;
    /* position statically instead */
  }
}
```

Additionally, `app.js` adds `body.reduced-motion` on load when the media query matches. CSS rules under `body.reduced-motion` replicate the `@media` overrides as a fallback for browsers or test environments that may not evaluate media queries.

Animated elements requiring guards:
- `.orbit-wrapper` (orbital rotation)
- `.orbit-icon` (float-wiggle)
- `.custom-cursor-follower` (rAF-driven; cursor.js already checks `prefersReducedMotion()`)
- `.grain-canvas` (rAF-driven; grains.js already checks)
- `.typing cursor blink` (`@keyframes blink`)
- `.reveal-init`, `.slide-in-left`, `.slide-in-right`, `.slide-in-up` (entrance transitions)
- `#scroll-progress` (transition: width)
- `.section-title::after` gradientSweep animation

### CSS File Organization

| File | Responsibility |
|---|---|
| `tokens.css` | All CSS custom properties; nothing else |
| `reset.css` | Box-model reset, `*` rules, `html`/`body` base |
| `layout.css` | `.container`, `.section`, `.section-title`, `.sr-only`, `.scroll-progress`, grid helpers |
| `animations.css` | All `@keyframes`; reduced-motion guards for each |
| `navigation.css` | `#navbar`, `.nav-container`, `.nav-menu`, `.hamburger`, `.nav-link`, active/scrolled states |
| `hero.css` | `.hero`, `.hero-content`, `.hero-text`, `.hero-title`, `.avatar-container`, `.sun-core`, `.orbit-wrapper`, `.orbit-icon`, `.glow-genz-button`, `.cursor` |
| `sections.css` | `#about`, `#projects`, `#contact`, `footer`, `.about-content`, `.skills-grid`, `.skill-tag`, `.contact-content`, `.contact-item`, `.social-link`, `.social-links` |
| `components.css` | `.project-card`, `.project-image`, `.project-content`, `.project-tech`, `.project-links`, `.contact-form`, `.form-group`, `.field-error`, `.toast-container`, `.toast`, `.download-overlay`, `.custom-cursor`, `.custom-cursor-follower`, `.code-animation` |
| `404.css` | 404 page specific styles |

### Naming Conventions

Block-Element-Modifier (BEM-lite):
- Block: `project-card`, `contact-form`, `nav-menu`
- Element: `project-card__image` → kept flat as `project-image` (existing convention)
- Modifier: `nav-link active`, `hamburger active`, `toast success/error`

No utility classes beyond `.sr-only`, `.container`, `.section`. State changes via `.active`, `.visible`, `.revealed`, `.loading`, `.error`, `.scrolled` class toggles applied by JavaScript.

---

## JavaScript Module Design

### Module Changes Summary

| Module | Status | Key Changes |
|---|---|---|
| `config.js` | Modified | Remove hardcoded EmailJS literals; read from `import.meta.env` |
| `contact.js` | Modified | Use env-var config; export `isValidEmail`/`isNonEmpty`; inline error spans; fallback email in error toast |
| `dom.js` | Unchanged | Already has `prefersReducedMotion`, `debounce`, `throttle`, `smoothScrollTo` |
| `app.js` | Minor | Strip `console.log`; add JSDoc; ensure no debug flags |
| All others | Unchanged | Existing behavior preserved; JSDoc annotations added |

### `config.js` — Revised Design

```js
import { content } from '../../data/content.js';

/**
 * @typedef {Object} EmailJsConfig
 * @property {string} serviceId
 * @property {string} templateId
 * @property {string} publicKey
 */

/**
 * Application configuration derived from environment variables and content data.
 * @type {{
 *   typingSpeed:        number,
 *   deletingSpeed:      number,
 *   pauseBeforeDelete:  number,
 *   pauseBeforeNext:    number,
 *   headerOffset:       number,
 *   phrases:            string[],
 *   emailjs:            EmailJsConfig,
 *   fallbackEmail:      string
 * }}
 */
export const Config = {
  typingSpeed:       content.typing.speed,
  deletingSpeed:     content.typing.deletingSpeed,
  pauseBeforeDelete: content.typing.pauseBeforeDelete,
  pauseBeforeNext:   content.typing.pauseBeforeNext,
  headerOffset:      80,
  phrases:           content.typing.phrases,
  emailjs: {
    serviceId:  import.meta.env.VITE_EMAILJS_SERVICE_ID  ?? '',
    templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '',
    publicKey:  import.meta.env.VITE_EMAILJS_PUBLIC_KEY  ?? '',
  },
  fallbackEmail: content.contact.email,
};
```

### `contact.js` — Updated JSDoc Signatures

```js
/**
 * Checks whether a value is a non-empty, non-whitespace string.
 * Exported for unit testing (P4).
 * @param {string} value
 * @returns {boolean}
 */
export function isNonEmpty(value) { … }

/**
 * Checks whether a string matches the basic email pattern [^\s@]+@[^\s@]+\.[^\s@]+
 * Exported for unit testing (P4).
 * @param {string} value
 * @returns {boolean}
 */
export function isValidEmail(value) { … }

/**
 * Displays an inline field error message and marks the input as invalid.
 * Uses textContent only — no innerHTML with dynamic data.
 * @param {HTMLElement} input   - the form field element
 * @param {string}      message - the error text to display
 * @returns {void}
 */
function showFieldError(input, message) { … }

/**
 * Clears an inline field error.
 * @param {HTMLElement} input
 * @returns {void}
 */
function clearFieldError(input) { … }

/**
 * Initializes the contact form: validation, EmailJS submission, error handling.
 * Shows error toast with fallback email (Config.fallbackEmail) when EmailJS fails.
 * @returns {void}
 */
export async function initContactForm() { … }
```

Fallback error message:
```js
showError(
  `Failed to send message. Please email ${Config.fallbackEmail} directly.`,
  6000
);
```

### Environment Variables

| Variable | Purpose |
|---|---|
| `VITE_EMAILJS_SERVICE_ID` | EmailJS service identifier (replaces `service_ninaz6r` literal) |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS template identifier (replaces `template_ere1ozg` literal) |
| `VITE_EMAILJS_PUBLIC_KEY` | EmailJS public key (replaces `uPoSjG7bVcAb_0Nhy` literal) |

All three are build-time only (Vite replaces `import.meta.env.VITE_*` at bundle time). They are never present in the deployed JS bundle as separate identifiable strings beyond their usage context — Vite tree-shakes and inlines them as literals in the minified output. This is the standard Vite approach for browser-safe public keys.

---

## Security Design

### Content Security Policy

Full CSP header string for `_headers`:

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://cdn.jsdelivr.net https://prameshbhurtel.com.np; connect-src 'self' https://api.emailjs.com https://www.google-analytics.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```

Notes on `'unsafe-inline'`:
- `script-src`: Required for the existing inline `gtag` script block and the JSON-LD `<script type="application/ld+json">` block. Removing these would require externalizing GA initialization, which is out of scope for this revamp. This is a known, accepted trade-off; `nonce`-based CSP is a future hardening step.
- `style-src`: Required for `orbit.js` dynamically injecting `<style id="orbit-keyframes">`. Future hardening: move keyframes to `animations.css` to eliminate this `unsafe-inline` need.

The `cdn.jsdelivr.net` allowance covers devicons and the CapCut logo used in orbit icons. The `api.emailjs.com` allowance covers EmailJS XHR submissions.

### Complete `_headers` File Design

```
# Security headers (all paths)
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://cdn.jsdelivr.net https://prameshbhurtel.com.np; connect-src 'self' https://api.emailjs.com https://www.google-analytics.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()

# No-cache for HTML entry points (always revalidate)
/index.html
  Cache-Control: no-cache, no-store, must-revalidate

/404.html
  Cache-Control: no-cache, no-store, must-revalidate

# 1-year cache for hashed static assets
/assets/*.js
  Cache-Control: public, max-age=31536000, immutable

/assets/*.css
  Cache-Control: public, max-age=31536000, immutable

/assets/images/*
  Cache-Control: public, max-age=31536000, immutable

/assets/*.pdf
  Cache-Control: public, max-age=31536000, immutable

/*.js
  Cache-Control: public, max-age=31536000, immutable

/*.css
  Cache-Control: public, max-age=31536000, immutable
```

### `.env.example` Contents

```dotenv
# EmailJS credentials — required before `npm run build`
# Obtain from https://dashboard.emailjs.com/admin

# Your EmailJS Service ID (found under Email Services)
VITE_EMAILJS_SERVICE_ID=your_service_id_here

# Your EmailJS Template ID (found under Email Templates)
VITE_EMAILJS_TEMPLATE_ID=your_template_id_here

# Your EmailJS Public Key (found under Account > API Keys)
VITE_EMAILJS_PUBLIC_KEY=your_public_key_here
```

### DOM Safety Rules

1. **Never** use `innerHTML`, `outerHTML`, or `document.write` with any string that includes user-submitted data or data fetched from an external source.
2. **Use** `textContent` for all dynamic text insertion (contact form field values, error messages, toast messages).
3. **Allowed** `innerHTML` usages (static string literals only, no dynamic concatenation):
   - Toast icon SVGs in `toast.js` (static SVG markup, no variables)
   - `grain-canvas` and `scroll-progress` created via `document.createElement` (not `innerHTML`)
   - Orbit keyframes style block in `orbit.js` (static CSS text, no variables)
4. All `<a target="_blank">` elements must have `rel="noopener noreferrer"` — enforced in HTML and in any JS-generated anchor elements.

---

## Performance Design

### Critical CSS Strategy

```html
<!-- Critical: render-blocking; loads synchronously -->
<link rel="stylesheet" href="assets/tokens-[hash].css">
<link rel="stylesheet" href="assets/reset-[hash].css">
<link rel="stylesheet" href="assets/layout-[hash].css">
<link rel="stylesheet" href="assets/animations-[hash].css">
<link rel="stylesheet" href="assets/navigation-[hash].css">
<link rel="stylesheet" href="assets/hero-[hash].css">

<!-- Non-critical: deferred via media="print" trick -->
<link rel="stylesheet" href="assets/sections-[hash].css"
      media="print" onload="this.media='all'">
<link rel="stylesheet" href="assets/components-[hash].css"
      media="print" onload="this.media='all'">

<!-- noscript fallback for non-critical CSS -->
<noscript>
  <link rel="stylesheet" href="assets/sections-[hash].css">
  <link rel="stylesheet" href="assets/components-[hash].css">
</noscript>
```

With `build.cssCodeSplit: false` Vite outputs a single CSS bundle. To maintain the critical/non-critical split, `cssCodeSplit` is set to `true` and Vite's CSS chunking is guided by import order in `app.js` or by using separate CSS entry chunks in `rollupOptions`. Alternatively, the existing multi-file approach is preserved by keeping CSS files imported from `index.html` directly (not from JS), which Vite handles correctly.

The simpler approach (consistent with current implementation): keep the HTML `<link>` strategy. Vite hashes filenames on build; the `media="print"` deferred pattern continues to work since Vite replaces `src/css/` paths with `assets/[hash].css` paths in the processed `index.html`.

### JS Loading Strategy

`<script type="module" src="src/js/app.js">` is deferred by default in HTML (`type="module"` implies `defer`). No change needed. Inside `app.js`, non-critical modules (cursor, QoL, grains) are already loaded synchronously; they can optionally be dynamic imports for marginal gain:

```js
// Optional future optimization — non-critical modules
const { initCursor } = await import('./modules/cursor.js');
const { initQoL }    = await import('./modules/qol.js');
```

This is optional and not required for Lighthouse ≥90 on this small site.

### Image Strategy

All existing `<picture>` + `srcset` + `sizes` attributes are preserved exactly. Additions:

- Hero avatar: `fetchpriority="high"` ✓ already present; `decoding="sync"` ✓ already present
- All lazy images: `loading="lazy"` ✓ already present
- All `<img>` elements: `width` and `height` ✓ already present (prevents CLS)
- No images are added or removed

### Vite Configuration Additions

```js
// vite.config.js
import { defineConfig } from 'vite';

export default defineConfig({
  root: './',
  publicDir: 'public',   // manifest.json, sitemap.xml, robots.txt, _headers, _redirects
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,       // never inline PDFs or large images
    cssCodeSplit: true,          // keep per-file CSS chunks for critical/non-critical split
    rollupOptions: {
      input: {
        main:     './index.html',
        notFound: './404.html',
      },
      output: {
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames:  'assets/[name]-[hash].js',
        entryFileNames:  'assets/[name]-[hash].js',
      },
    },
  },
});
```

Move `manifest.json`, `sitemap.xml`, `robots.txt`, `_headers`, and `_redirects` to a `public/` directory so Vite copies them to `dist/` automatically.

### Expected Lighthouse Targets

| Metric | Target | How Achieved |
|---|---|---|
| Performance score | ≥90 | Deferred non-critical CSS; `type="module"` deferred JS; hashed assets for cache; lazy images; `fetchpriority="high"` on hero image |
| LCP | ≤2.5s | Hero image preloaded + `fetchpriority="high"`; critical CSS synchronous; Outfit font preconnect + preload |
| CLS | ≤0.1 | All `<img>` have explicit `width`/`height`; no dynamic layout shifts from JS on load; Outfit font uses `font-display: swap` (from Google Fonts URL) |
| Accessibility | ≥95 | Visible focus indicators (`:focus-visible`); single h1; labeled inputs; semantic landmarks; ARIA attributes |
| SEO | ≥95 | Canonical tag; OG/Twitter/JSON-LD preserved; `robots.txt`; `sitemap.xml`; descriptive `alt` and `aria-label` throughout |

---

## Deployment and Infrastructure Design

### Updated `wrangler.jsonc`

```jsonc
{
  // Cloudflare Worker name — matches the project
  "name": "portfolio",

  // Use the latest stable Workers compatibility date at time of revamp
  // Check https://developers.cloudflare.com/workers/platform/compatibility-dates/
  "compatibility_date": "2025-05-01",

  // Enables Workers Observability (request logs and analytics in Cloudflare dashboard)
  "observability": {
    "enabled": true
  },

  // Serve static assets from the Vite build output directory
  "assets": {
    "directory": "dist"
  },

  // nodejs_compat enables Node.js built-in APIs if any Worker scripts are added later.
  // Currently unused by the static-assets-only setup but harmless.
  "compatibility_flags": [
    "nodejs_compat"
  ]
}
```

### `_redirects` (preserved + comments)

```
# Cloudflare Workers Assets — custom redirects
# Vanity shortlinks for sharing
/github    https://github.com/Pramesh-Bhurtel      301
/linkedin  https://www.linkedin.com/in/prameshbhurtel/ 301
/cv        /assets/Pramesh-Bhurtel-Resume.pdf       301

# Catch-all: serve custom 404 page for unrecognized paths
/* /404.html 404
```

### Environment Variable Injection

Vite reads `.env` (gitignored) at `npm run build` time and replaces all `import.meta.env.VITE_*` references with their literal string values in the bundle. The resulting JS bundle contains the credential values as plain strings — this is acceptable for EmailJS public keys, which are designed for client-side use and are rate-limited by EmailJS per service ID.

For CI/CD (e.g., GitHub Actions):
```yaml
# .github/workflows/deploy.yml (sketch)
env:
  VITE_EMAILJS_SERVICE_ID:  ${{ secrets.VITE_EMAILJS_SERVICE_ID }}
  VITE_EMAILJS_TEMPLATE_ID: ${{ secrets.VITE_EMAILJS_TEMPLATE_ID }}
  VITE_EMAILJS_PUBLIC_KEY:  ${{ secrets.VITE_EMAILJS_PUBLIC_KEY }}
```

### Build Output Validation Script

A post-build check (`scripts/validate-build.js`) run as part of `npm run build`:

```js
// Verifies dist/ contains the required manifest of files:
const required = [
  'dist/index.html', 'dist/404.html', 'dist/manifest.json',
  'dist/sitemap.xml', 'dist/robots.txt',
  'dist/assets/Pramesh-Bhurtel-Resume.pdf',
  'dist/assets/images/thumbnail.webp',
];
// Also verifies no console.log in dist/*.js
// Exits with code 1 on failure
```

---

## Migration Plan (Phased)

### Phase 1 — Audit + Security Fix (highest priority)

1. Run `npm audit` and document all findings.
2. Run Lighthouse against production URL and record baseline scores.
3. Document all WCAG AA failures, broken features, and misconfigured headers.
4. Create `src/data/content.js` with the exact schema above.
5. Migrate `config.js` to read EmailJS credentials from `import.meta.env`.
6. Create `.env` (gitignored) with real credentials; create `.env.example` with placeholders.
7. Update `.gitignore` to include `.env`.
8. Verify build succeeds and contact form still works.

**Deliverable:** No live credential in any committed source file.

### Phase 2 — Architecture Restructure

1. Rename `src/css/` → `src/styles/`.
2. Update all `<link href="src/css/...">` in HTML to `src/styles/...` (Vite handles hashing on build).
3. Create `src/components/` directory (empty placeholder, documented in README).
4. Move `manifest.json`, `sitemap.xml`, `robots.txt`, `_headers`, `_redirects` to `public/` for automatic Vite copying.
5. Update `vite.config.js` with `publicDir: 'public'` and new `rollupOptions`.
6. Add JSDoc annotations to all exported functions across all modules.
7. Remove any `console.log` statements from modules.

**Deliverable:** Clean directory structure; hashed assets in `dist/`.

### Phase 3 — UI/UX Refinement

1. Add fluid typography tokens (`--text-h1` through `--text-mono`) to `tokens.css`.
2. Apply fluid font sizes to all heading and body rules (replace fixed `clamp()` values).
3. Add `role="list"` / `role="listitem"` to skills grid.
4. Add `aria-labelledby` to each section.
5. Add inline `field-error` spans to contact form; wire up `aria-describedby`.
6. Add `id="about-heading"` etc. to section h2 elements.
7. Add `:focus-visible` rules to all interactive elements.
8. Audit and fix every `<a target="_blank">` to include `rel="noopener noreferrer"`.
9. Verify hamburger has `aria-controls="nav-menu"` and correct `aria-expanded` behavior.

**Deliverable:** WCAG AA compliance; correct heading hierarchy; all interactive elements labeled.

### Phase 4 — Testing Infrastructure

1. Install Vitest, jsdom, fast-check, Playwright (exact versions).
2. Add `test` and `test:e2e` scripts to `package.json`.
3. Implement P1 (content snapshot), P4 (form validation PBT), P5 (HTML structure), P6 (asset integrity).
4. Implement P3 (link integrity) as a slow integration test.
5. Implement P7 (reduced-motion CSS static analysis).
6. Implement P2 (overflow) and all e2e journeys in Playwright.
7. Run full suite; fix any failures.

**Deliverable:** `npm run test` exits 0; `npm run test:e2e` exits 0.

### Phase 5 — Security Hardening

1. Apply the full CSP header string to `_headers` (already designed above).
2. Add `Permissions-Policy` with extended feature list.
3. Add `no-cache` rules for `index.html` and `404.html`.
4. Audit all remaining `innerHTML` usages; migrate dynamic ones to `textContent`.
5. Run `npm audit --production`; resolve any high/critical findings.

**Deliverable:** Zero high/critical npm audit findings; CSP deployed.

### Phase 6 — Performance Optimization

1. Update `vite.config.js` with `assetsInlineLimit: 0` and new `output` filename patterns.
2. Verify the `media="print"` deferred CSS pattern still works with hashed filenames.
3. Run `npm run build && npm run preview`; measure Lighthouse mobile scores.
4. Fix any score misses (CLS, LCP).

**Deliverable:** Lighthouse mobile Performance ≥90, LCP ≤2.5s, CLS ≤0.1, A11y ≥95, SEO ≥95.

### Phase 7 — Final QA + Documentation + Deployment

1. Write / update `README.md` with all required sections.
2. Run full test suite (unit + e2e); confirm all pass.
3. Run link checker (P3).
4. Manual smoke test: `npm run preview`; test all five critical journeys.
5. Deploy to Cloudflare via `wrangler deploy`.
6. Rerun Lighthouse against production; confirm targets met.
7. Document final Lighthouse scores in `README.md`.

**Deliverable:** Site live at https://prameshbhurtel.com.np/ with all requirements satisfied.

---

## Architecture Diagram

```mermaid
graph TD
  subgraph Source
    A[index.html] -->|imports| B[src/js/app.js]
    B --> C[config.js]
    B --> D[contact.js]
    B --> E[typing.js]
    B --> F[orbit.js]
    B --> G[grains.js]
    B --> H[navigation.js]
    B --> I[scroll.js]
    B --> J[download.js]
    B --> K[cursor.js]
    B --> L[qol.js]
    C --> M[src/data/content.js]
    D --> C
    E --> C
    C -->|reads| N[import.meta.env VITE_EMAILJS_*]
  end

  subgraph BuildSystem
    O[Vite 5] -->|bundles| P[dist/]
    N -->|injected at build time| O
    Q[.env] -->|read by| O
  end

  subgraph Deployment
    P -->|wrangler deploy| R[Cloudflare Workers Assets]
    S[_headers] --> R
    T[_redirects] --> R
  end

  subgraph Tests
    M -->|imported by| U[tests/unit/content.test.js P1]
    C -->|isValidEmail isNonEmpty| V[tests/unit/contact.test.js P4]
    P -->|read by| W[tests/integration/ P5 P6]
    P -->|served by preview| X[tests/e2e/ P2 P3 P7 e2e]
  end
```
