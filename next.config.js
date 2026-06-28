/** @type {import('next').NextConfig} */

const BUILD_ID = Date.now().toString();

const nextConfig = {
  env: {
    NEXT_PUBLIC_BUILD_ID: BUILD_ID,
  },
  // Prioritize build speed over bundle size/runtime optimization.
  compress: false,
  // Configure allowed external image domains
  images: {
    domains: ['cdn.pixabay.com'],
  },
  // Disable TypeScript type checking during build
  typescript: {
    ignoreBuildErrors: true,
  },
  // Disable ESLint during build
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Experimental features for faster builds
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
  // Build optimization
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // Webpack optimizations
  webpack: (config) => {
    // Optimize chunks
    config.optimization = {
      ...config.optimization,
      minimize: false,
      splitChunks: {
        ...config.optimization.splitChunks,
        maxInitialRequests: 25,
        minSize: 20000,
      },
    };
    return config;
  },
  // Configure page rendering
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
};

module.exports = nextConfig;
