import type { NextConfig } from "next";

// Read when the app is built, so set API_URL before `next build`.
const apiUrl = process.env.API_URL ?? "http://localhost:3001";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The browser only talks to this site, so login cookies stay first-party.
  rewrites: async () => [
    { source: "/api/:path*", destination: `${apiUrl}/api/:path*` },
  ],
};

export default nextConfig;
