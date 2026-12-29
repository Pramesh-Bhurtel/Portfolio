import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

// The page is static, so inline scripts cannot carry a per-request nonce;
// 'unsafe-inline' is limited to them while every other source stays same-origin.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' https://cloudflareinsights.com${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

// On Cloudflare, files in public/ skip the Worker and get their headers from public/_headers:
// keep both lists the same.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Short links from the first version of the site.
  async redirects() {
    return [
      { source: "/github", destination: "https://github.com/Pramesh-Bhurtel", permanent: true },
      { source: "/linkedin", destination: "https://www.linkedin.com/in/prameshbhurtel/", permanent: true },
      { source: "/cv", destination: "/Pramesh-Bhurtel-Resume.pdf", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Frame URLs carry a version, see FRAME_VERSION in src/lib/frameEngine.ts.
      { source: "/frames/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // The resume is not linked from the page and stays out of search results.
      { source: "/Pramesh-Bhurtel-Resume.pdf", headers: [{ key: "X-Robots-Tag", value: "noindex, noarchive" }] },
    ];
  },
};

export default nextConfig;
