import type { NextConfig } from "next";

// The FastAPI service. In development it runs on :8000 (see README).
// Requests to /api/* are proxied there so the browser stays same-origin
// and session cookies work without CORS.
const API_ORIGIN = process.env.BENIHIME_API_ORIGIN ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // Next's gzip buffers proxied Server-Sent Events (live job progress) until the stream ends.
  // Compression is done by the reverse proxy (Caddy) in production instead.
  compress: false,
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_ORIGIN}/:path*` }];
  },
};

export default nextConfig;
