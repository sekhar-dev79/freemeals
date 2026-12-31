'use client';

import { Star } from 'lucide-react';
import { useEffect } from 'react';
import { z } from 'zod';
import { useStored } from './useStored';

const NONE: string[] = [];
const list = z.array(z.string()).max(200);
const parse = (data: unknown) => list.parse(data);
export const useFavourites = () => useStored<string[]>('favourite-tools', NONE, parse);
export const useRecent = () => useStored<string[]>('recent-tools', NONE, parse);

/** The star beside a tool's name. Also notes the visit, on this device only. */
export function ToolTracker({ id }: { id: string }) {
  const [favourites, setFavourites] = useFavourites();
  const [, setRecent] = useRecent();
  useEffect(() => setRecent((all) => [id, ...all.filter((other) => other !== id)].slice(0, 12)), [id, setRecent]);
  const on = favourites?.includes(id) ?? false;
  return (
    <button type="button" className="icon-button star" aria-pressed={on} aria-label="Favourite" title="Keep in your favourites" onClick={() => setFavourites((all) => (all.includes(id) ? all.filter((other) => other !== id) : [...all, id]))}>
      <Star fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}
