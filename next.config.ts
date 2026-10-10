import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a verification build run alongside `next dev` without sharing .next/
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  // data/*.json is read with fs at runtime (API routes, dashboard) — ship it with every function.
  outputFileTracingIncludes: { "/**": ["./data/**/*"] },
  experimental: { optimizePackageImports: ["lucide-react", "@react-three/drei"] },
};

export default nextConfig;
