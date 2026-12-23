import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Player photos are served from Wikimedia Commons (see lib/player-photos.ts)
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org", pathname: "/wikipedia/commons/**" },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8000/api/:path*'
      }
    ]
  }
};

export default nextConfig;
