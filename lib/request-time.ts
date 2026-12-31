import 'server-only';
import { connection } from 'next/server';

/** The time of this visit. Calling it makes the page render per request instead of at build time. */
export async function requestTime(): Promise<number> {
  await connection();
  return Date.now();
}
