import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* The admin reads content/data from disk; make sure serverless bundles carry it. */
  outputFileTracingIncludes: {
    '/admin/**': ['./content/data/**'],
  },
  /* Image uploads from the admin go through a server action. */
  experimental: {
    serverActions: { bodySizeLimit: '5mb' },
  },
  /* The previous site lived at /about; keep old links and bookmarks working. */
  async redirects() {
    return [{ source: '/about', destination: '/', permanent: true }];
  },
};

export default nextConfig;
