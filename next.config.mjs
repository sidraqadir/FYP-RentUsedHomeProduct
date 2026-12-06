/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/backend/:path*',
        destination: 'https://usmanzahoor505-001-site1.ftempurl.com/api/:path*',
      },
    ];
  },
};

export default nextConfig;
