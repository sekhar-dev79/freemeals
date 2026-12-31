import type { Metadata, Viewport } from 'next';
import { Anek_Devanagari, Anek_Latin, Anek_Telugu } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Navigation } from '@/components/Navigation';
import { SITE } from '@/lib/site';
import { THEMES, themeCss, themeScript } from '@/lib/themes';
import './globals.css';

// One type family across three scripts, because organisers write names in Telugu and Hindi too.
// The two Indic fonts are only downloaded on pages that contain those characters.
const latin = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-latin' });
const telugu = Anek_Telugu({ subsets: ['telugu'], variable: '--font-telugu', preload: false });
const devanagari = Anek_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', preload: false });

const description = 'Find free meals near you in India, and use free tools for students that run in your browser.';
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: free meals, free tools and free help`, template: `%s | ${SITE.name}` },
  description,
  openGraph: { siteName: SITE.name, type: 'website', locale: 'en_IN', images: ['/og'] },
};
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: THEMES.thali.bg[0] },
    { media: '(prefers-color-scheme: dark)', color: THEMES.thali.bg[1] },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${latin.variable} ${telugu.variable} ${devanagari.variable}`} suppressHydrationWarning>
      <head><style dangerouslySetInnerHTML={{ __html: themeCss() }} /></head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a className="skip-link" href="#main">Skip to content</a>
        <Navigation />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
