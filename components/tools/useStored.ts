'use client';

import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();
/** Used when the browser refuses to store anything, such as in some private windows. */
const memory = new Map<string, string>();

const readRaw = (key: string) => {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

/**
 * State kept in this browser and shared between its tabs. `parse` must throw on data it doesn't
 * recognise. Returns `undefined` until the page is running in the browser.
 */
export function useStored<T>(name: string, initial: T, parse: (data: unknown) => T): [T | undefined, (next: T | ((current: T) => T)) => void] {
  const key = `freemeals:${name}`;
  const read = useCallback((): T => {
    const raw = readRaw(key);
    const cached = cache.get(key);
    if (cached && cached.raw === raw) return cached.value as T;
    let value = initial;
    try {
      if (raw !== null) value = parse(JSON.parse(raw));
    } catch {}
    cache.set(key, { raw, value });
    return value;
  }, [key, initial, parse]);
  const subscribe = useCallback((listener: () => void) => {
    listeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', listener);
    };
  }, []);
  const value = useSyncExternalStore<T | undefined>(subscribe, read, () => undefined);
  const set = useCallback(
    (next: T | ((current: T) => T)) => {
      const raw = JSON.stringify(typeof next === 'function' ? (next as (current: T) => T)(read()) : next);
      try {
        localStorage.setItem(key, raw);
        memory.delete(key);
      } catch {
        memory.set(key, raw);
      }
      listeners.forEach((listener) => listener());
    },
    [key, read],
  );
  return [value, set];
}
