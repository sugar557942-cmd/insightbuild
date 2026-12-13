import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/renewal", destination: "/" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
