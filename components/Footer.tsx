import Link from 'next/link';
import { NAV, SITE } from '@/lib/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="muted">{SITE.tagline}</p>
        <nav aria-label="Footer">
          <ul className="footer-links">
            {NAV.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
            <li><Link href="/food/add">Add a meal</Link></li>
            <li><Link href="/admin">Admin</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
