'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase/browser';

/**
 * Shows the admin pages only to a signed-in account with the admin role. This is for clarity:
 * the actual protection is row level security in the database, which checks the same role.
 */
export function AdminGate({ title, children }: { title: string; children: (db: SupabaseClient) => ReactNode }) {
  const [access, setAccess] = useState<'checking' | 'admin' | 'none'>(supabase ? 'checking' : 'none');
  const [error, setError] = useState(supabase ? '' : 'The database is not configured on this site.');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    // Fires once straight away with the saved session, then on every change.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const admin = session?.user.app_metadata.role === 'admin';
      setAccess(admin ? 'admin' : 'none');
      if (session && !admin) setError('This account is not an admin.');
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    const { error: failed } = await supabase.auth.signInWithPassword({
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
    });
    if (failed) setError(failed.status === 400 ? 'Email or password is incorrect.' : 'Could not reach the sign-in service. Try again shortly.');
    setBusy(false);
  }

  if (access === 'checking') return <div className="wrap section" role="status">Checking your sign-in…</div>;
  if (access === 'none' || !supabase)
    return (
      <div className="wrap narrow section">
        <form className="form" onSubmit={signIn}>
          <h1>Admin sign in</h1>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="input" /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
          <div role="alert">{error && <p className="alert">{error}</p>}</div>
          <button className="button" disabled={busy || !supabase}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    );
  return (
    <div className="wrap section">
      <div className="section-head">
        <h1>{title}</h1>
        <div className="button-row">
          <Link className="button quiet" href="/admin">Meals</Link>
          <Link className="button quiet" href="/admin/reports">Reports</Link>
          <button type="button" className="button quiet" onClick={() => supabase!.auth.signOut()}>Sign out</button>
        </div>
      </div>
      {children(supabase)}
    </div>
  );
}
