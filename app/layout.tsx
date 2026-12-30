import type { Metadata, Viewport } from 'next';
import { Anek_Devanagari, Anek_Latin, Anek_Telugu } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Navigation } from '@/components/Navigation';
import { SITE } from '@/lib/site';
import './globals.css';

// One type family across three scripts, because organisers write names in Telugu and Hindi too.
// The two Indic fonts are only downloaded on pages that contain those characters.
const latin = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--font-latin' });
const telugu = Anek_Telugu({ subsets: ['telugu'], variable: '--font-telugu', preload: false });
const devanagari = Anek_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', preload: false });

const description = 'Find free meals near you in India. Free tools for students that run in your browser are on the way.';
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: free meals, free tools and free help`, template: `%s | ${SITE.name}` },
  description,
  openGraph: { siteName: SITE.name, type: 'website', locale: 'en_IN', images: ['/icon-512.png'] },
};
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#11161f' },
  ],
};

// Runs before the first paint so the page never flashes the wrong theme.
const themeScript = `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${latin.variable} ${telugu.variable} ${devanagari.variable}`} suppressHydrationWarning>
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
