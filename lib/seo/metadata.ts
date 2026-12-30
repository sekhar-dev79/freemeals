import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

/** Everything a public page needs: title, description, one official address and a sharing picture. */
export function pageMetadata({ title, description, path, image = '/og' }: { title: string; description: string; path: string; image?: string }): Metadata {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE.name, type: 'website', locale: 'en_IN', images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
