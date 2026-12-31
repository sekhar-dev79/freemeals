'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef } from 'react';
import { NAV, SITE } from '@/lib/site';
import { AppearanceMenu } from './AppearanceMenu';
import { Mark } from './Mark';
import { SiteSearch } from './SiteSearch';

const Wordmark = ({ onClick }: { onClick?: () => void }) => (
  <Link href="/" className="wordmark" onClick={onClick}><Mark />{SITE.name}</Link>
);

export function Navigation() {
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  const links = NAV.map(({ href, label, accent }) => (
    <li key={href}>
      <Link href={href} data-accent={accent} onClick={close} aria-current={pathname === href ? 'page' : pathname.startsWith(`${href}/`) ? 'true' : undefined}>{label}</Link>
    </li>
  ));
  return (
    <header className="site-header">
      <div className="wrap">
        <Wordmark />
        <nav aria-label="Main"><ul className="nav-links">{links}</ul></nav>
        <SiteSearch />
        <AppearanceMenu />
        <button type="button" className="icon-button menu-button" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()} aria-label="Open menu"><Menu /></button>
      </div>
      <dialog ref={drawer} className="drawer" aria-label="Menu">
        <div className="wrap">
          <Wordmark onClick={close} />
          <button type="button" className="icon-button" onClick={close} aria-label="Close menu"><X /></button>
        </div>
        <nav aria-label="Menu"><ul className="drawer-links">{links}</ul></nav>
      </dialog>
    </header>
  );
}
