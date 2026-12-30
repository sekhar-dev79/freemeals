import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  // The Vercel project was set up for Vite, so the old variable names still work.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
      process.env.VITE_SUPABASE_ANON_KEY ??
      '',
  },
  // Links from the previous version of the site.
  redirects: async () => [
    { source: '/explore', destination: '/food', permanent: true },
    { source: '/meal/:id', destination: '/food/:id', permanent: true },
    { source: '/add', destination: '/food/add', permanent: true },
    { source: '/reports', destination: '/food/about', permanent: true },
  ],
};

export default config;
