import type { NextConfig } from "next";

/**
 * GitHub Pages serves project sites from /<repo-name>. The deploy workflow
 * passes that prefix in PAGES_BASE_PATH; locally it is empty.
 */
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  turbopack: { root: process.cwd() },
};

export default nextConfig;
