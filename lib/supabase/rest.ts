import 'server-only';
import { SUPABASE_KEY, SUPABASE_URL, hasSupabase } from './env';

export class RestError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

type Init = RequestInit & { next?: { revalidate: number; tags: string[] } };

/** Calls the database as an anonymous visitor, so row level security always applies. */
export const rest = <T>(path: string, init?: Init) => request<T>(SUPABASE_KEY, path, init);

/** Runs one of the database functions that only this server may call. */
export function serverRpc(name: 'submit_meal' | 'report_meal' | 'send_contact_message', params: Record<string, unknown>): Promise<void> {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new RestError('SUPABASE_SECRET_KEY is not set, so forms cannot be saved');
  return request(secret, `rpc/${name}`, { method: 'POST', body: JSON.stringify(params), cache: 'no-store' });
}

async function request<T>(key: string, path: string, init: Init = {}): Promise<T> {
  if (!hasSupabase) throw new RestError('Supabase is not configured');
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      // Older keys are JWTs and set the role through this header. Newer ones must not be sent in it.
      ...(key.startsWith('eyJ') && { Authorization: `Bearer ${key}` }),
      'Content-Type': 'application/json',
    },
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
