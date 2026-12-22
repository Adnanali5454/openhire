/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  // NEXT_PUBLIC_ADMIN_URL: set in Railway to your admin service URL.
  // e.g. https://openhire-admin.up.railway.app
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com',
    NEXT_PUBLIC_ADMIN_URL: process.env.NEXT_PUBLIC_ADMIN_URL || '',
  },
  async rewrites() {
    // BACKEND_URL must be set in Railway to the backend service URL.
    // Accepts with or without protocol — we normalise to https:// if missing.
    // Falls back to localhost:4000 for local dev.
    const raw = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const base = withProtocol.replace(/\/+$/, '');
    return [
      {
        source: '/api/v1/:path*',
        destination: `${base}/api/v1/:path*`,
      },
      {
        // Profile pictures. Private files under this path still need the API token.
        source: '/uploads/:path*',
        destination: `${base}/uploads/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
