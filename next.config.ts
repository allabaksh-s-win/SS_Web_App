import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Amplify Basic builds lean; images are pre-optimised webp in /public.
  images: { unoptimized: true },
  experimental: {
    // Invoice uploads in /admin/invoices are capped at 3 MB in the server action.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
