import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Amplify Basic builds lean; images are pre-optimised webp in /public.
  images: { unoptimized: true },
};

export default nextConfig;
