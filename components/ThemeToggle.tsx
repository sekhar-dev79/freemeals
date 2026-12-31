'use client';

import { Moon, Sun } from 'lucide-react';

/** Follows the device until the visitor chooses, then remembers the choice. */
export function ThemeToggle() {
  function toggle() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {}
  }
  return (
    <button type="button" className="icon-button" onClick={toggle} aria-label="Switch between light and dark mode">
      <Moon className="show-light" />
      <Sun className="show-dark" />
    </button>
  );
}
