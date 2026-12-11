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
      {
        // Xevora sells one product. The catalog list showed the old G-Flash
        // entries and photos from the database, so send shoppers to its page.
        source: '/products',
        destination: '/product/15',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
