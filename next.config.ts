import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Images are pre-sized WebP files in public/img; skip the Vercel
  // image-optimisation service so it uses no transformation quota.
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
