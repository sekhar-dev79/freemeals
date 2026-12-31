'use client';

import { z } from 'zod';
import { useStored } from './tools/useStored';

const NONE: string[] = [];
const schema = z.array(z.string()).max(1000);
const parse = (data: unknown) => schema.parse(data);
/** The meals someone has kept, by id. Stored on this device only. */
export function useSavedMeals() {
  const [saved, setSaved] = useStored<string[]>('saved-meals', NONE, parse);
  return { saved: saved ?? NONE, toggle: (id: string) => setSaved((all) => (all.includes(id) ? all.filter((other) => other !== id) : [...all, id])) };
}
