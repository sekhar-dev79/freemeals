import 'server-only';
import { createHmac } from 'node:crypto';
import { headers } from 'next/headers';

/** Groups addresses that belong to one connection: an IPv6 customer controls a whole /64. */
export function networkOf(ip: string): string {
  if (!ip.includes(':') || ip.startsWith('::ffff:')) return ip.replace('::ffff:', '');
  const [head = '', tail] = ip.toLowerCase().split('::');
  const start = head ? head.split(':') : [];
  const end = tail ? tail.split(':') : [];
  const full = tail === undefined ? start : [...start, ...Array<string>(Math.max(0, 8 - start.length - end.length)).fill('0'), ...end];
  return full.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, '')).join(':');
}

/**
 * A one-way code for the visitor's connection, used only to limit repeat submissions. It is
 * keyed with a secret, so it can't be turned back into an address. Vercel sets the header
 * itself and discards any value the visitor sends.
 */
export async function senderCode(): Promise<string> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  return createHmac('sha256', process.env.SUPABASE_SECRET_KEY ?? '').update(networkOf(ip)).digest('hex').slice(0, 32);
}
