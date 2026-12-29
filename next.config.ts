import type { NextConfig } from 'next';

// GitHub Pages serves this site from /Portfolio_Resume. Local dev stays at /.
const basePath = process.env.GITHUB_PAGES === 'true' ? '/Portfolio_Resume' : '';

export default {
  output: 'export',
  // GitHub Pages serves folders, so each page is written as folder/index.html.
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  agentRules: false,
  devIndicators: false,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
} satisfies NextConfig;
