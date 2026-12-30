'use client';

import type { Session, SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase/browser';

const PAGES = [
  ['/admin', 'Meals'],
  ['/admin/reports', 'Reports'],
  ['/admin/messages', 'Messages'],
  ['/admin/log', 'Activity log'],
  ['/admin/security', 'Security'],
] as const;

type Access = 'checking' | 'signed-out' | 'needs-code' | 'admin';

/**
 * Shows the admin pages only to a signed-in admin. This is for clarity: the actual protection
 * is the database, where is_admin() makes the same checks on every read and write.
 */
export function AdminGate({ title, children }: { title: string; children: (db: SupabaseClient) => ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>();
  const [access, setAccess] = useState<Access>(supabase ? 'checking' : 'signed-out');
  const [error, setError] = useState(supabase ? '' : 'The database is not configured on this site.');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    // Fires once straight away with the saved session, then on every change.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const token = session?.access_token;
  const isAdmin = session?.user.app_metadata.role === 'admin';
  useEffect(() => {
    if (!supabase || session === undefined) return;
    let current = true;
    void (async () => {
      let next: Access = 'signed-out';
      if (token && isAdmin) {
        const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        next = data?.nextLevel === 'aal2' && data.currentLevel !== 'aal2' ? 'needs-code' : 'admin';
      }
      if (!current) return;
      setAccess(next);
      if (token && !isAdmin) {
        setError('This account is not an admin.');
        void supabase.auth.signOut({ scope: 'local' });
      }
    })();
    return () => { current = false; };
  }, [session, token, isAdmin]);

  async function submit(event: FormEvent<HTMLFormElement>, action: (form: FormData) => Promise<string | undefined>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    const message = await action(form);
    if (message) setError(message);
    setBusy(false);
  }
  async function signIn(form: FormData) {
    const { error: failed } = await supabase!.auth.signInWithPassword({ email: String(form.get('email')).trim(), password: String(form.get('password')) });
    if (failed) return failed.status === 400 ? 'Email or password is incorrect.' : failed.status === 429 ? 'Too many attempts. Wait a few minutes and try again.' : 'Could not reach the sign-in service. Try again shortly.';
  }
  async function verifyCode(form: FormData) {
    const { data } = await supabase!.auth.mfa.listFactors();
    const factorId = data?.totp[0]?.id;
    if (!factorId) return 'Could not load your two-step settings. Try again shortly.';
    const { error: failed } = await supabase!.auth.mfa.challengeAndVerify({ factorId, code: String(form.get('code')).replace(/\s/g, '') });
    if (failed) return 'That code didn’t work. Enter the newest one from your app.';
  }

  if (access === 'checking') return <div className="wrap section" role="status">Checking your sign-in…</div>;
  if (access === 'needs-code')
    return (
      <div className="wrap narrow section">
        <form className="form" onSubmit={(event) => submit(event, verifyCode)}>
          <h1>Enter your code</h1>
          <p>Open your authenticator app and enter the 6-digit code for this site.</p>
          <div className="field"><label htmlFor="code">Code</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required className="input" /></div>
          <div role="alert">{error && <p className="alert">{error}</p>}</div>
          <div className="button-row">
            <button className="button" disabled={busy}>{busy ? 'Checking…' : 'Continue'}</button>
            <button type="button" className="button quiet" onClick={() => supabase!.auth.signOut()}>Use another account</button>
          </div>
        </form>
      </div>
    );
  if (access === 'signed-out' || !supabase)
    return (
      <div className="wrap narrow section">
        <form className="form" onSubmit={(event) => submit(event, signIn)}>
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
        <nav aria-label="Admin" className="button-row">
          {PAGES.map(([href, label]) => <Link key={href} className="button quiet" href={href} aria-current={pathname === href ? 'page' : undefined}>{label}</Link>)}
          <button type="button" className="button quiet" onClick={() => supabase!.auth.signOut()}>Sign out</button>
        </nav>
      </div>
      {children(supabase)}
    </div>
  );
}
