import { defineConfig } from 'vite';

export default defineConfig({
  root: './',
  publicDir: 'public',   // manifest.json, sitemap.xml, robots.txt, _headers, _redirects
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'assets',
    assetsInlineLimit: 0,       // never inline PDFs or large images as data URIs (R9.7)
    cssCodeSplit: true,          // keep per-file CSS chunks for critical/non-critical split
    sourcemap: false,            // no source maps in production (security best practice)
    target: 'es2020',            // target modern browsers (Cloudflare Workers V8 runtime)
    rollupOptions: {
      input: {
        main:     './index.html',
        notFound: './404.html',
      },
      output: {
        // Content-addressed filenames for long-term cache busting (R9.7)
        assetFileNames: 'assets/[name]-[hash][extname]',
        chunkFileNames:  'assets/[name]-[hash].js',
        entryFileNames:  'assets/[name]-[hash].js',
      },
    },
  },
  // Vite env var prefix (default is VITE_)
  envPrefix: 'VITE_',
  // Preview server config (matches Cloudflare Assets behavior)
  preview: {
    port: 4173,
    strictPort: false,
  },
});
