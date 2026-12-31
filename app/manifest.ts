import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
import { THEMES } from '@/lib/themes';

/** Lets people add the site to their home screen, with shortcuts to each section. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name, short_name: SITE.name, description: SITE.tagline, start_url: '/', display: 'standalone', lang: 'en-IN',
    background_color: THEMES.thali.bg[0], theme_color: THEMES.thali.bg[0],
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [{ name: 'Free meals', url: '/food' }, { name: 'Free tools', url: '/tools' }, { name: 'Free resources', url: '/resources' }],
  };
}
