import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return ['/renewal', '/blueprint', '/blueprint/index.html', '/renewal/index.html'].map(source => ({
      source, destination: '/', permanent: true,
    }));
  },
  async headers() {
    return ['/api/:path*','/admin/:path*','/auth/:path*','/trends/:id'].map(source => ({
      source, headers: [{ key:'X-Robots-Tag', value:'noindex, nofollow' }],
    }));
  },
};

export default nextConfig;
