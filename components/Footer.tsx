import Link from 'next/link';
import { FOOTER_NAV, NAV, SITE } from '@/lib/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="muted">{SITE.tagline}</p>
        <nav aria-label="Footer">
          <ul className="footer-links">
            {[...NAV, ...FOOTER_NAV].map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
