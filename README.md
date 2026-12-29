# Pramesh Bhurtel portfolio

    npm install
    npm run build
    npm start        # http://localhost:3000
    npm run lint
    npm run typecheck

- `src/lib/content.ts`: all text. Projects, skills, certificates, links and dates are edited here.
- `src/lib/frameEngine.ts`: decides which of the 240 character frames to decode and show; `stageRenderer.ts` draws them (WebGL 2, plain canvas as fallback), `frameWorker.ts` runs both away from the page.
- `src/components/Portfolio.tsx`: the one scroll controller. Wheel, menu links, back and forward all move the page through it, and every scroll animation and the character read the same position.
- `src/lib/pageMap.ts`: which part of the character video belongs to which section. Sections can change height without shifting the poses.
- `src/lib/structuredData.ts`: facts for search engines, built from `content.ts`.
- `public/frames/motion.png` and `src/lib/frameBoxes.ts`: measured from the frames (how each pair moves, where the character is). They must be regenerated if the frames change.
- `public/frames/1280` and `public/frames/1920`: transparent WebP frames, in video order at 24 fps.
- `public/Pramesh-Bhurtel-Resume.pdf`: the resume with the phone number removed. Not linked from the page.

## Before deploying

- The canonical, sitemap and social links use `https://prameshbhurtel.com.np`. For another address, set `NEXT_PUBLIC_SITE_URL` at build time and edit `src/app/robots.txt` and `src/app/sitemap.xml`.
- Frames are cached by browsers for a year. If you replace them, regenerate those two files and raise `FRAME_VERSION` in `src/lib/frameEngine.ts`.
- Cloudflare builds and publishes every push to `main` (`npm run build`, then `wrangler deploy`). It serves the plain files in `out/`.
- The security headers are in `next.config.ts` (for `npm start`) and `public/_headers` (for Cloudflare). Change both.
