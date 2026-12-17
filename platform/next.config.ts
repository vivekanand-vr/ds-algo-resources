import type { NextConfig } from "next";

// The whole site is a static export: every page is rendered to HTML at build
// time from the repo's .cpp and .md files, and all user data lives in the
// browser. Set NEXT_PUBLIC_BASE_PATH (e.g. "/ds-algo-resources") when hosting
// under a sub-path such as GitHub Pages.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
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
