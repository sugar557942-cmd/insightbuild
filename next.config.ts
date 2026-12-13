import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return ['/blueprint', '/blueprint/index.html', '/renewal/index.html'].map(source => ({
      source, destination: '/', permanent: true,
    }));
  },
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
