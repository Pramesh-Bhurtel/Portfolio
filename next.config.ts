import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

// The page is static, so inline scripts cannot carry a per-request nonce;
// 'unsafe-inline' is limited to them while every other source stays same-origin.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

// Cloudflare sets WORKERS_CI and serves plain files, so there the build writes them to out/.
// Those files get their headers from public/_headers: keep both lists the same.
const files = process.env.WORKERS_CI === "1";

const nextConfig: NextConfig = {
  ...(files && { output: "export" }),
  poweredByHeader: false,
  headers: files ? undefined : async () => {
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
