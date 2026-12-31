'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_THEME, THEMES, type ThemeName } from '@/lib/themes';

export type Mode = 'system' | 'light' | 'dark';
const CHANGED = 'appearance-changed';
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const save = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {} // Nothing can be stored, so the choice lasts until the page closes.
};
const root = () => document.documentElement;
const systemMode = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let mode: Mode | undefined;

export function setMode(next: Mode) {
  mode = next;
  save('theme', next === 'system' ? null : next);
  root().dataset.theme = next === 'system' ? systemMode() : next;
  window.dispatchEvent(new Event(CHANGED));
}
export function setPalette(next: ThemeName) {
  save('palette', next);
  root().dataset.palette = next;
  window.dispatchEvent(new Event(CHANGED));
}
const currentMode = (): Mode => {
  const saved = read('theme');
  return (mode ??= saved === 'light' || saved === 'dark' ? saved : 'system');
};
const currentPalette = () => {
  const name = root().dataset.palette;
  return name && name in THEMES ? (name as ThemeName) : DEFAULT_THEME;
};
function subscribe(listener: () => void) {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const onSystem = () => { if (currentMode() === 'system') root().dataset.theme = systemMode(); };
  // Another tab changed the colours.
  const onStorage = (event: StorageEvent) => {
    if (event.key === 'theme') { mode = undefined; const now = currentMode(); root().dataset.theme = now === 'system' ? systemMode() : now; }
    if (event.key === 'palette' && event.newValue && event.newValue in THEMES) root().dataset.palette = event.newValue;
    listener();
  };
  system.addEventListener('change', onSystem);
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGED, listener);
  return () => {
    system.removeEventListener('change', onSystem);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGED, listener);
  };
}
export const useMode = () => useSyncExternalStore<Mode>(subscribe, currentMode, () => 'system');
export const usePalette = () => useSyncExternalStore<ThemeName>(subscribe, currentPalette, () => DEFAULT_THEME);
