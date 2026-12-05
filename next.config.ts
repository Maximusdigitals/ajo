import type { NextConfig } from "next";

// GitHub Pages hosting: when GITHUB_PAGES=true, the app is built as a
// static export under the /ajo base path, which is where a project
// site lives: https://maximusdigitals.github.io/ajo/
// The repo does not exist yet (Maxwell creates it). If the repo name
// changes, change basePath here and rebuild. A static export has no
// server, so /api/prices is removed for the export build and the client
// fetches CoinGecko's public no-key endpoint directly instead.
const isPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(isPages
    ? {
        output: "export" as const,
        basePath: "/ajo",
        assetPrefix: "/ajo/",
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
  cacheComponents: !isPages,
  partialPrefetching: !isPages,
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
