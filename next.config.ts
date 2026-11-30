import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* The admin reads content/data from disk; make sure serverless bundles carry it. */
  outputFileTracingIncludes: {
    '/admin/**': ['./content/data/**'],
  },
  /* The previous site lived at /about; keep old links and bookmarks working. */
  async redirects() {
    return [{ source: '/about', destination: '/', permanent: true }];
  },
};

export default nextConfig;
