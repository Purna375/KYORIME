import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Performance optimizations
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  experimental: {
    scrollRestoration: true,
  },
  // Bundle analysis and custom resolution
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // Custom alias resolution
    config.resolve.alias['@'] = path.resolve(__dirname);

    // Add bundle analyzer in development
    if (!dev && !isServer) {
      config.plugins.push(
        new webpack.DefinePlugin({
          __BUNDLE_ANALYZE__: JSON.stringify(process.env.ANALYZE === 'true'),
        })
      );
    }

    return config;
  },
};

export default nextConfig;
