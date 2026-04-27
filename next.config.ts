import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for @xenova/transformers to work in Next.js API routes
  serverExternalPackages: ['@xenova/transformers', 'onnxruntime-node', 'sharp'],

  // Next.js 16 Turbopack compatibility with custom webpack configs
  turbopack: {},

  webpack: (config, { isServer }) => {
    if (isServer) {
      // Don't bundle these on server — they are Node native modules
      config.externals = config.externals || [];
    }
    return config;
  },
};

export default nextConfig;
