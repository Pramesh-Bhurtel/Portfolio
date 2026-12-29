# Pramesh Bhurtel | Portfolio

**Live: https://prameshbhurtel.com.np**

![Portrait of Pramesh Bhurtel in front of the name PRAMESH](src/app/opengraph-image.jpg)

A one-page portfolio told through a character that moves as you scroll. The character is a 240-frame sequence drawn with WebGL 2 in a web worker, and every animation follows the same scroll position.

Built with Next.js, React, TypeScript, GSAP, Lenis, Framer Motion and three.js. It runs on Cloudflare Workers through [vinext](https://github.com/cloudflare/vinext).

## Run it locally

Needs Node.js 22 or newer.

    npm install
    npm run dev             # development, http://localhost:3000
    npm run build
    npm start               # production build, http://localhost:3000

Checks:

    npm run lint
    npm run typecheck

## Cloudflare Workers

The Worker is named `portfolio`. Its settings are in `wrangler.jsonc` and `vite.config.ts`. No environment variables are needed.

    npm run build:vinext    # build into dist/
    npm run start:vinext    # test that build locally
    npm run deploy:vinext   # build, then publish to https://prameshbhurtel.com.np

Stop `start:vinext` before building or deploying: on Windows it keeps `dist/` locked.

For automatic deploys (Worker, Settings, Builds), use:

- Build command: `npm run build:vinext`
- Deploy command: `npx wrangler deploy --config dist/server/wrangler.json`

`run_worker_first` in `wrangler.jsonc` keeps the character frames out of the Worker. Without it every visit would cost about 250 Worker requests.

## Where things are

- `src/lib/content.ts`: all text. Projects, skills, certificates, links and dates are edited here.
- `src/components/Portfolio.tsx`: the one scroll controller. Wheel, menu links, back and forward all move the page through it, and every scroll animation and the character read the same position.
- `src/lib/pageMap.ts`: which part of the character sequence belongs to which section. Sections can change height without shifting the poses.
- `src/lib/frameEngine.ts`: decides which frames to decode and show. `stageRenderer.ts` draws them (WebGL 2, plain canvas as fallback) and `frameWorker.ts` runs both away from the page.
- `src/lib/structuredData.ts`: facts for search engines, built from `content.ts`.
- `public/frames/1280` and `public/frames/1920`: transparent WebP frames, in order.
- `public/frames/motion.png` and `src/lib/frameBoxes.ts`: measured from the frames (how each pair moves, where the character is).

## When you change something

- **Address:** set `NEXT_PUBLIC_SITE_URL` at build time, and edit `src/app/robots.txt`, `src/app/sitemap.xml` and the route in `wrangler.jsonc`.
- **Frames:** browsers keep them for a year. If you replace them, regenerate `motion.png` and `frameBoxes.ts`, and raise `FRAME_VERSION` in `src/lib/frameEngine.ts`.
- **Security headers:** they are in `next.config.ts` and in `public/_headers` (for files Cloudflare serves without the Worker). Change both.

The [first version of this site](https://github.com/Pramesh-Bhurtel/Portfolio/tree/ae8c3429bf4bc67dce06b60c0db4ba1bd9ac8c5e) is still in the history.
