import 'server-only';
import { SUPABASE_KEY, SUPABASE_URL, hasSupabase } from './env';

export class RestError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

/** Calls the database as an anonymous visitor, so row level security always applies. */
export async function rest<T>(path: string, init: RequestInit & { next?: { revalidate: number } } = {}): Promise<T> {
  if (!hasSupabase) throw new RestError('Supabase is not configured');
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', ...init.headers },
    signal: AbortSignal.timeout(8000),
  });
  const body = await response.text();
  if (!response.ok) {
    let error: { message?: string; code?: string } = {};
    try {
      error = JSON.parse(body);
    } catch {}
    throw new RestError(error.message ?? `Database answered ${response.status}`, error.code);
  }
  return (body ? JSON.parse(body) : undefined) as T;
}
