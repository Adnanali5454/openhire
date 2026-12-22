/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { hostname: '**' }
    ]
  },
  async rewrites() {
    // BACKEND_URL must be set in Railway. Accepts with or without protocol —
    // normalised to https:// if missing. Falls back to localhost:4000 for local dev.
    const raw =
      process.env.BACKEND_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      'http://localhost:4000';
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const base = withProtocol.replace(/\/+$/, '').replace(/\/api\/v1$/, '');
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
}

module.exports = nextConfig
