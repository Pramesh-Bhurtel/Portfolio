/**
 * @file content.js
 * @description Single source of truth for all factual content on the portfolio site.
 * This module has zero DOM references, zero imports, and zero side effects.
 * All text is extracted verbatim from index.html.
 */

// ---------------------------------------------------------------------------
// JSDoc Typedefs
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} SocialLink
 * @property {string} platform  - Platform name, e.g. 'Facebook'
 * @property {string} handle    - Username/handle, e.g. 'pramesh.bhurtel.12'
 * @property {string} url       - Full HTTPS URL
 * @property {string} ariaLabel - Accessible label for screen readers
 */

/**
 * @typedef {Object} ProjectImage
 * @property {string} src    - Default image src path
 * @property {string} srcset - Responsive image srcset attribute value
 * @property {string} sizes  - Responsive image sizes attribute value
 * @property {string} alt    - Alt text for the image
 * @property {number} width  - Intrinsic image width in pixels
 * @property {number} height - Intrinsic image height in pixels
 */

/**
 * @typedef {Object} ProjectLink
 * @property {string} label - Link label text, e.g. 'Live Demo'
 * @property {string} url   - Full HTTPS URL
 */

/**
 * @typedef {Object} Project
 * @property {string}        title       - Project title
 * @property {string}        description - Project description paragraph
 * @property {string[]}      tech        - Technology/platform tags
 * @property {ProjectLink[]} links       - External project links (may be empty)
 * @property {ProjectImage}  image       - Image metadata for the project card
 */

/**
 * @typedef {Object} ContactInfo
 * @property {string} email          - Contact email address
 * @property {string} phone          - Display phone number string
 * @property {string} phoneTel       - tel: URI for the phone number
 * @property {string} location       - Display location string
 * @property {string} locationMapUrl - Google Maps URL for the location
 */

/**
 * @typedef {Object} SeoMeta
 * @property {string} title           - Page <title> content
 * @property {string} description     - Meta description content
 * @property {string} keywords        - Meta keywords content
 * @property {string} author          - Meta author content
 * @property {string} themeColor      - Meta theme-color content
 * @property {string} canonicalUrl    - Canonical URL
 * @property {string} ogLocale        - Open Graph locale
 * @property {string} ogType          - Open Graph type
 * @property {string} ogUrl           - Open Graph URL
 * @property {string} ogTitle         - Open Graph title
 * @property {string} ogDescription   - Open Graph description
 * @property {string} ogImage         - Open Graph image URL
 * @property {string} ogImageAlt      - Open Graph image alt text
 * @property {string} ogImageType     - Open Graph image MIME type
 * @property {string} ogSiteName      - Open Graph site name
 * @property {string} twitterCard     - Twitter card type
 * @property {string} twitterTitle    - Twitter card title
 * @property {string} twitterDesc     - Twitter card description
 * @property {string} twitterImage    - Twitter card image URL
 * @property {string} twitterImageAlt - Twitter card image alt text
 * @property {string} twitterCreator  - Twitter creator handle
 * @property {string} twitterSite     - Twitter site handle
 * @property {string} analyticsId     - Google Analytics measurement ID
 */

/**
 * @typedef {Object} JsonLdPerson
 * @property {string}   '@type'     - Schema.org type ('Person')
 * @property {string}   '@id'       - JSON-LD node ID URI
 * @property {string}   name        - Person's full name
 * @property {string}   url         - Person's website URL
 * @property {string}   image       - Person's profile image URL
 * @property {string}   jobTitle    - Person's job title
 * @property {string[]} sameAs      - Array of social profile URLs
 * @property {string[]} knowsAbout  - Array of topics the person knows about
 */

/**
 * @typedef {Object} JsonLdWebSite
 * @property {string} '@type'     - Schema.org type ('WebSite')
 * @property {string} '@id'       - JSON-LD node ID URI
 * @property {string} url         - Website URL
 * @property {string} name        - Website name
 * @property {{ '@id': string }} publisher - Publisher reference
 */

/**
 * @typedef {Object} SeoData
 * @property {SeoMeta}      meta    - All <meta> and <title> values
 * @property {JsonLdPerson} person  - JSON-LD Person structured data node
 * @property {JsonLdWebSite} website - JSON-LD WebSite structured data node
 */

/**
 * @typedef {Object} TypingConfig
 * @property {number}   speed             - ms per character while typing
 * @property {number}   deletingSpeed     - ms per character while deleting
 * @property {number}   pauseBeforeDelete - ms pause after full phrase displayed
 * @property {number}   pauseBeforeNext   - ms pause before typing next phrase
 * @property {string[]} phrases           - Phrases to cycle through in the hero
 */

/**
 * @typedef {Object} CodeAnimationLine
 * @property {string}  text   - The text content of the code line
 * @property {boolean} indent - Whether this line is indented
 */

/**
 * @typedef {Object} NavigationItem
 * @property {string} label  - Display label for the nav link
 * @property {string} anchor - Target anchor href, e.g. '#home'
 */

// ---------------------------------------------------------------------------
// Personal
// ---------------------------------------------------------------------------

/** @type {string} */
export const name = 'Pramesh Bhurtel';

/** @type {string} */
export const role = 'Computer Science Student & Creative Content Creator';

/** @type {string} */
export const greeting = "Hello, I'm Pramesh Bhurtel";

/** @type {string} */
export const heroQuote = 'Expanding skills and discovering new ways to innovate';

/** @type {string} */
export const bio =
  "I'm Pramesh, a passionate student driven by curiosity across technology, sports, and marketing. From programming and cybersecurity to creative fan engagement, I love blending innovation with strategy. My goal is to keep learning, build meaningful projects, and create lasting impact through tech and community.";

// ---------------------------------------------------------------------------
// CV
// ---------------------------------------------------------------------------

/** @type {string} */
export const cvPath = 'assets/Pramesh-Bhurtel-Resume.pdf';

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------

/** @type {string[]} */
export const skills = ['HTML', 'CSS', 'JavaScript', 'Python', 'Capcut', 'Canva'];

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------

/** @type {NavigationItem[]} */
export const navigation = [
  { label: 'Home',     anchor: '#home' },
  { label: 'About',    anchor: '#about' },
  { label: 'Projects', anchor: '#projects' },
  { label: 'Contact',  anchor: '#contact' },
];

// ---------------------------------------------------------------------------
// Social Links
// ---------------------------------------------------------------------------

/** @type {SocialLink[]} */
export const socials = [
  {
    platform:  'Facebook',
    handle:    'pramesh.bhurtel.12',
    url:       'https://www.facebook.com/pramesh.bhurtel.12',
    ariaLabel: 'Facebook',
  },
  {
    platform:  'Instagram',
    handle:    'pramesh_bhurtel',
    url:       'https://www.instagram.com/pramesh_bhurtel/',
    ariaLabel: 'Instagram',
  },
  {
    platform:  'GitHub',
    handle:    'Pramesh-Bhurtel',
    url:       'https://github.com/Pramesh-Bhurtel',
    ariaLabel: 'GitHub',
  },
  {
    platform:  'LinkedIn',
    handle:    'prameshbhurtel',
    url:       'https://www.linkedin.com/in/prameshbhurtel/',
    ariaLabel: 'LinkedIn',
  },
];

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------

/** @type {ContactInfo} */
export const contact = {
  email:          'contact@prameshbhurtel.com.np',
  phone:          '+977 9846236703',
  phoneTel:       'tel:+9779846236703',
  location:       'Kathmandu, Nepal',
  locationMapUrl: 'https://www.google.com/maps/search/?api=1&query=Kathmandu%2C+Nepal',
};

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

/** @type {Project[]} */
export const projects = [
  {
    title: 'Gorkhas Spirit',
    description:
      'A dedicated social media hub for Kathmandu Gorkhas, built to unite fans through engaging content, match updates, and interactive campaigns.',
    tech: ['Facebook', 'Instagram', 'TikTok', 'Canva', 'Capcut'],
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
      width:  600,
      height: 400,
    },
  },
  {
    title: 'Portfolio Website',
    description:
      'A modern, responsive portfolio website designed to highlight projects, skills, and achievements with smooth animations and clean layout.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    links: [
      { label: 'Source Code', url: 'https://github.com/Pramesh-Bhurtel/Portfolio' },
    ],
    image: {
      src:    'assets/images/pf.webp',
      srcset: 'assets/images/pf-400.webp 400w, assets/images/pf.webp 800w',
      sizes:  '(max-width: 480px) 400px, (max-width: 1024px) 600px, 800px',
      alt:    'Portfolio Website',
      width:  600,
      height: 400,
    },
  },
  {
    title: 'Nepal Premier League S2',
    description:
      'Box Office Volunteer during the Nepal Premier League. Handled ticket sales, crowd coordination, and customer queries during match days.',
    tech: ['Khalti Events', 'Empowerment Hub'],
    links: [],
    image: {
      src:    'assets/images/box.office.webp',
      srcset: 'assets/images/box.office-400.webp 400w, assets/images/box.office.webp 800w',
      sizes:  '(max-width: 480px) 400px, (max-width: 1024px) 600px, 800px',
      alt:    'Nepal Premier League S2',
      width:  600,
      height: 400,
    },
  },
  {
    title: 'ViperHarmonics',
    description:
      'A high-fidelity digital harmonium featuring real-time audio synthesis, MIDI support, and a professional QR-based notation sharing system.',
    tech: ['Web Audio API', 'JavaScript', 'CSS3', 'MIDI'],
    links: [
      { label: 'Live Demo',   url: 'https://pramesh-bhurtel.github.io/ViperHarmonics/' },
      { label: 'Source Code', url: 'https://github.com/Pramesh-Bhurtel/ViperHarmonics' },
    ],
    image: {
      src:    'assets/images/ViperHarmonics.webp',
      srcset: 'assets/images/ViperHarmonics-400.webp 400w, assets/images/ViperHarmonics.webp 512w',
      sizes:  '(max-width: 480px) 400px, 512px',
      alt:    'ViperHarmonics',
      width:  600,
      height: 400,
    },
  },
  {
    title: 'Fire Ninja',
    description:
      'A blazing arcade slash game where you slice fireballs, dodge bombs, and unleash the ultimate Fire Nova with smooth physics.',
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
      width:  600,
      height: 400,
    },
  },
];

// ---------------------------------------------------------------------------
// SEO & Structured Data
// ---------------------------------------------------------------------------

/** @type {SeoData} */
export const seo = {
  meta: {
    title:           'Pramesh Bhurtel | Portfolio — CS Student & Creative Developer',
    description:     'Passionate Computer Science student, tech enthusiast, and creative developer. Skilled in Web Development, Python, and digital media creation.',
    keywords:        'Pramesh Bhurtel, Portfolio, Web Developer, Computer Science, Nepal, Kathmandu, Student, Python, JavaScript, HTML, CSS, React',
    author:          'Pramesh Bhurtel',
    themeColor:      '#570000',
    canonicalUrl:    'https://prameshbhurtel.com.np/',
    ogLocale:        'en_US',
    ogType:          'website',
    ogUrl:           'https://prameshbhurtel.com.np/',
    ogTitle:         'Pramesh Bhurtel | Portfolio',
    ogDescription:   'Passionate student driven by curiosity across technology, sports, and marketing.',
    ogImage:         'https://prameshbhurtel.com.np/assets/images/thumbnail.png',
    ogImageAlt:      'Pramesh Bhurtel Portfolio Thumbnail',
    ogImageType:     'image/png',
    ogSiteName:      'Pramesh Bhurtel',
    twitterCard:     'summary_large_image',
    twitterTitle:    'Pramesh Bhurtel | Portfolio',
    twitterDesc:     'Tech enthusiast blending programming with creative content.',
    twitterImage:    'https://prameshbhurtel.com.np/assets/images/thumbnail.png',
    twitterImageAlt: 'Pramesh Bhurtel Portfolio Thumbnail',
    twitterCreator:  '@pramesh_bhurtel',
    twitterSite:     '@pramesh_bhurtel',
    analyticsId:     'G-DXRBV7TEVB',
  },

  /** @type {JsonLdPerson} */
  person: {
    '@type':    'Person',
    '@id':      'https://prameshbhurtel.com.np/#person',
    name:       'Pramesh Bhurtel',
    url:        'https://prameshbhurtel.com.np',
    image:      'https://prameshbhurtel.com.np/assets/images/thumbnail.png',
    jobTitle:   'Computer Science Student & Creative Content Creator',
    sameAs: [
      'https://www.facebook.com/pramesh.bhurtel.12',
      'https://www.instagram.com/pramesh_bhurtel/',
      'https://github.com/Pramesh-Bhurtel',
      'https://www.linkedin.com/in/prameshbhurtel/',
    ],
    knowsAbout: ['Python', 'Web Development', 'CapCut', 'Canva', 'Creative Marketing'],
  },

  /** @type {JsonLdWebSite} */
  website: {
    '@type':    'WebSite',
    '@id':      'https://prameshbhurtel.com.np/#website',
    url:        'https://prameshbhurtel.com.np/',
    name:       'Pramesh Bhurtel | Portfolio',
    publisher:  { '@id': 'https://prameshbhurtel.com.np/#person' },
  },
};

// ---------------------------------------------------------------------------
// Typing Animation
// ---------------------------------------------------------------------------

/** @type {TypingConfig} */
export const typing = {
  speed:             100,
  deletingSpeed:     50,
  pauseBeforeDelete: 2000,
  pauseBeforeNext:   500,
  phrases: [
    'Tech Enthusiast',
    'Student',
    'Problem Solver',
    'Code Explorer',
    'AI Explorer',
    'Innovator',
  ],
};

// ---------------------------------------------------------------------------
// Code Animation (About section visual)
// ---------------------------------------------------------------------------

/**
 * Lines for the decorative code-animation block in the About section.
 * aria-hidden="true" on the container — purely decorative.
 * @type {CodeAnimationLine[]}
 */
export const codeAnimation = [
  { text: "const developer = {", indent: false },
  { text: "name: 'Pramesh',",    indent: true  },
  { text: "role: 'Student',",    indent: true  },
  { text: "interests: ['technology', 'sports', 'marketing'],", indent: true },
  { text: "goal: 'Build meaningful projects'",                 indent: true },
  { text: "};",                  indent: false },
];

// ---------------------------------------------------------------------------
// Convenience re-export: unified content object
// (mirrors the design.md schema; individual named exports are preferred)
// ---------------------------------------------------------------------------

/**
 * Unified content object — all site data in one place.
 * Consumers may import individual named exports (preferred) or this object.
 */
export const content = {
  name,
  role,
  greeting,
  heroQuote,
  bio,
  cvPath,
  skills,
  navigation,
  socials,
  contact,
  projects,
  seo,
  typing,
  codeAnimation,
};
