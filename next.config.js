const crypto = require('crypto');

const buildId = crypto.randomBytes(8).toString('hex');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  output: 'export',

  env: {
    NEXT_PUBLIC_BUILD_ID: buildId,
  },
};

// Available to the browser and to metadata, so the manifest link includes the
// base path when the deploy sets one (configure-pages injects `basePath`).
nextConfig.env.NEXT_PUBLIC_BASE_PATH = nextConfig.basePath || '';

module.exports = nextConfig;
