import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Add any experimental features if needed
  },
  // Configure webpack to handle the new folder structure
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname),
      '@/components': path.resolve(__dirname, 'frontend/components'),
      '@/contexts': path.resolve(__dirname, 'frontend/contexts'),
      '@/lib': path.resolve(__dirname, 'frontend/lib'),
      '@/services': path.resolve(__dirname, 'backend/services'),
      '@/models': path.resolve(__dirname, 'backend/models'),
      '@/shared': path.resolve(__dirname, 'shared'),
      '@/config': path.resolve(__dirname, 'config'),
    };
    return config;
  }
};

export default nextConfig;
