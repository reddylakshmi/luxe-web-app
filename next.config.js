// @ts-check

/**
 * Multi-environment loading strategy:
 *
 *   NODE_ENV=development  →  .env + .env.development + .env.local  (pnpm dev)
 *   NODE_ENV=test         →  .env + .env.test                       (vitest)
 *   NODE_ENV=production   →  .env + .env.production + .env.local    (pnpm build/start)
 *   APP_ENV=staging       →  .env + .env.staging + .env.local       (staging deploy)
 *     (APP_ENV must be set before invoking next build/start;
 *      .env.staging is loaded here in next.config.js via dotenv)
 *
 * For standard envs (dev/test/prod) Next.js handles loading automatically.
 * For non-standard envs (staging, qa, etc.) we load the file here.
 */
const path = require("path");
const fs = require("fs");

const APP_ENV = process.env.APP_ENV;
const STANDARD_ENVS = new Set(["development", "test", "production"]);

if (APP_ENV && !STANDARD_ENVS.has(APP_ENV)) {
  const envFile = path.resolve(__dirname, `.env.${APP_ENV}`);
  if (fs.existsSync(envFile)) {
    // dotenv does not override vars already set in the process environment,
    // so CI-injected secrets always win over committed defaults.
    require("dotenv").config({ path: envFile });
    console.log(`[next.config.js] Loaded env file: .env.${APP_ENV}`);
  } else {
    console.warn(`[next.config.js] APP_ENV=${APP_ENV} but .env.${APP_ENV} not found — skipping`);
  }
}

const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true"
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    typedRoutes: true,
    optimizePackageImports: ["@builder.io/partytown"]
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "cdn.luxe.com" },
      { protocol: "https", hostname: "images.ctfassets.net" },
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" }
    ]
  },
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }]
      }
    ];
  }
};

module.exports = withBundleAnalyzer(nextConfig);
