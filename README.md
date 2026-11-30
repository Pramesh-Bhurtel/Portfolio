# Pramesh Bhurtel — Portfolio

Personal portfolio website for Pramesh Bhurtel, a Computer Science Student & Creative Content Creator based in Kathmandu, Nepal.

**Live:** https://prameshbhurtel.com.np/

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Vanilla HTML, CSS (ES Modules), JavaScript (ES Modules) |
| Build tool | [Vite 5](https://vitejs.dev/) |
| Hosting | [Cloudflare Workers Assets](https://developers.cloudflare.com/workers/static-assets/) |
| Email | [EmailJS](https://www.emailjs.com/) (browser SDK, CDN-loaded) |
| Analytics | Google Analytics 4 (`G-DXRBV7TEVB`) |
| Fonts | Google Fonts — Outfit + JetBrains Mono |

---

## Prerequisites

- Node.js 18 or later
- npm 9 or later
- A [Cloudflare account](https://cloudflare.com) and [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) for deployment

---

## Local Development

### 1. Clone and install

```bash
git clone https://github.com/Pramesh-Bhurtel/Portfolio.git
cd Portfolio
npm ci
```

### 2. Configure environment variables

Copy the example file and fill in your EmailJS credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

> Get these values from https://dashboard.emailjs.com/  
> — Service ID: Email Services → your service  
> — Template ID: Email Templates → your template  
> — Public Key: Account → API Keys (use the **public** key)

### 3. Start the dev server

```bash
npm run dev
```

Opens at http://localhost:5173

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build for production (output → `dist/`) |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run all unit and integration tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with V8 coverage report |
| `npm run validate` | Build + asset integrity check |
| `npm run ci` | Full CI pipeline: validate + test |

---

## Production Build

```bash
npm run build
```

Output is written to `dist/`. Verify the build:

```bash
npm run validate
```

---

## Deployment

The site deploys to Cloudflare Workers Assets.

### Prerequisites

```bash
npm install -g wrangler
wrangler login
```

### Deploy

```bash
npm run build
wrangler deploy
```

Configuration is in `wrangler.jsonc`. The `dist/` directory is served as static assets.

### Environment variables for CI/CD

If deploying from a CI environment (GitHub Actions, etc.), set these secrets:

| Variable | Description |
|---|---|
| `VITE_EMAILJS_SERVICE_ID` | EmailJS service ID |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS template ID |
| `VITE_EMAILJS_PUBLIC_KEY` | EmailJS public key |

---

## Project Structure

```
Portfolio/
├── index.html              # Main entry point
├── 404.html                # Custom 404 page
├── public/                 # Static files (copied verbatim to dist/)
│   ├── _headers            # Cloudflare HTTP headers + CSP
│   ├── _redirects          # Cloudflare URL redirects
│   ├── manifest.json       # Web app manifest
│   ├── sitemap.xml         # Sitemap
│   ├── robots.txt          # Robots directives
│   └── assets/
│       └── Pramesh-Bhurtel-Resume.pdf
├── src/
│   ├── data/
│   │   └── content.js      # Single source of truth for all site content
│   ├── js/
│   │   ├── app.js          # Main JS entry point
│   │   └── modules/        # Feature modules
│   └── styles/             # CSS files
├── assets/
│   └── images/             # Source images (WebP)
├── tests/
│   ├── unit/               # Unit and property-based tests
│   ├── integration/        # Build integrity tests
│   └── e2e/                # Journey tests (jsdom)
├── scripts/
│   └── validate-build.js   # Build output validator
├── docs/
│   └── audit-report.md     # Pre-revamp audit baseline
├── .env.example            # Environment variable template
├── vite.config.js          # Vite build configuration
├── vitest.config.js        # Vitest test configuration
└── wrangler.jsonc          # Cloudflare Workers deployment config
```

---

## License

MIT
