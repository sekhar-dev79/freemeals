'use client';

import { Search } from 'lucide-react';
import { openSearch } from './SiteSearch';

/** Looks like a search box and opens the full search, which has the keyboard handling. */
export const HeroSearch = () => (
  <button type="button" className="hero-search" onClick={openSearch}>
    <Search size={24} aria-hidden="true" /><span>What do you need today?</span><kbd aria-hidden="true" />
  </button>
);
