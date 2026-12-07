import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // turbopack: {
  //   root: '.',
  // },
  serverExternalPackages: ['firebase-admin', 'jwks-rsa', 'jose'],

  experimental: {
    scrollRestoration: true,
    agentUpgrade: "security",
  },
  allowedDevOrigins: ['localhost', '127.0.0.1', 'blandness-drown-shrank.ngrok-free.dev'],
  async redirects() {
    return [
      {
        source: '/admin/navigation',
        destination: '/admin',
        permanent: false,
      },
      {
        source: '/admin/dashboard',
        destination: '/admin',
        permanent: false,
      },
      {
        source: '/dashboard',
        destination: '/admin',
        permanent: false,
      },
      {
        source: '/products/g-flash-series',
        destination: '/products/quadbeam-pro',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
