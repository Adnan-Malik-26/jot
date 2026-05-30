import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow importing xlsx and papaparse (CommonJS) in client components
  transpilePackages: [],
  // Ensure react-big-calendar CSS loads properly
  experimental: {},
};

export default nextConfig;
