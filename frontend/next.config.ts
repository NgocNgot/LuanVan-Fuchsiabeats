import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-394a1c2da0f349e4b438d23154bd1c47.r2.dev",
      },
    ],
  },
};

export default nextConfig;
