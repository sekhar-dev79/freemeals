import Link from 'next/link';
import { SITE } from '@/lib/site';
import { CATEGORIES } from '@/lib/tools/registry';
import { TOOL_CATEGORIES } from '@/lib/tools/types';
import { Mark } from './Mark';

const COLUMNS: [title: string, links: [label: string, href: string][]][] = [
  ['Free meals', [['Browse meals', '/food'], ['Meals today', '/food?when=today'], ['Add a meal', '/food/add'], ['How we check', '/food/about']]],
  ['Free tools', [['All tools', '/tools'], ...CATEGORIES.slice(0, 5).map((category): [string, string] => [TOOL_CATEGORIES[category].name, `/tools/${category}`])]],
  ['More', [['Free resources', '/resources'], ['About', '/about'], ['Contact', '/contact'], ['Privacy', '/privacy'], ['Terms', '/terms'], ['Admin', '/admin']]],
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-brand">
          <Mark size={44} />
          <p>{SITE.tagline}</p>
          <p className="muted">No accounts, adverts or tracking.</p>
        </div>
        {COLUMNS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul className="footer-links">{links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
