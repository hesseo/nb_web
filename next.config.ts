import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "enoble.speedgabia.com" },
    ],
    qualities: [75, 100],
  },
};

export default nextConfig;
