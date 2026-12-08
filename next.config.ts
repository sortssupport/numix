import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Legacy /tools/<slug> URLs → dedicated pages (every tool has one).
  redirects() {
    return [
      { source: "/tools/:slug(.+-calculator)", destination: "/calculators/:slug", permanent: true },
      { source: "/tools/:slug(.+-converter)", destination: "/converters/:slug", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
