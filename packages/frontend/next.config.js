/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      // Proxy backend API routes (not next-auth which handles its own /api/auth/*)
      {
        source: '/api/print/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/print/:path*`,
      },
      {
        source: '/api/history',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/history`,
      },
    ];
  },
};

module.exports = nextConfig;
