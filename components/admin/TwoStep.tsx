'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useState, type FormEvent } from 'react';

interface Setup {
  id: string;
  qr: string;
  secret: string;
}

/** Turns on a second sign-in step with an authenticator app, using Supabase's built-in support. */
export function TwoStep({ db }: { db: SupabaseClient }) {
  const [factor, setFactor] = useState<string | null>();
  const [setup, setSetup] = useState<Setup>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error: failed } = await db.auth.mfa.listFactors();
    if (failed) setError('Could not load your settings. Try again shortly.');
    else setFactor(data.totp[0]?.id ?? null);
  }, [db]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request, not during render
    void load();
  }, [load]);

  async function attempt(action: () => Promise<string | undefined>) {
    setBusy(true);
    setError('');
    setError((await action()) ?? '');
    setBusy(false);
  }
  const start = () =>
    attempt(async () => {
      // Clears any earlier attempt that was never finished.
      const { data: existing } = await db.auth.mfa.listFactors();
      for (const old of existing?.all ?? []) if (old.status === 'unverified') await db.auth.mfa.unenroll({ factorId: old.id });
      const { data, error: failed } = await db.auth.mfa.enroll({ factorType: 'totp', issuer: 'FreeMeals' });
      if (failed) return 'Could not start. Try again shortly.';
      setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    });
  const finish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get('code')).replace(/\s/g, '');
    return attempt(async () => {
      const { error: failed } = await db.auth.mfa.challengeAndVerify({ factorId: setup!.id, code });
      if (failed) return 'That code didn’t work. Enter the newest one from your app.';
      setSetup(undefined);
      await load();
    });
  };
  const turnOff = () =>
    attempt(async () => {
      const { error: failed } = await db.auth.mfa.unenroll({ factorId: factor! });
      if (failed) return 'Could not turn it off. Sign in again and retry.';
      await db.auth.refreshSession();
      await load();
    });

  return (
    <section className="stack narrow">
      <h2>Two-step sign-in</h2>
      <p>Asks for a code from an authenticator app as well as your password, so a stolen password isn’t enough to get in.</p>
      {factor === undefined && !error && <p role="status">Loading…</p>}
      {factor && <><p className="live">Two-step sign-in is on</p><button type="button" className="button quiet" onClick={turnOff} disabled={busy}>Turn it off</button></>}
      {factor === null && !setup && <button type="button" className="button" onClick={start} disabled={busy}>Set up two-step sign-in</button>}
      {setup && (
        <form className="form" onSubmit={finish}>
          <p>Scan this with an authenticator app, such as Google Authenticator, then enter the code it shows.</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- a data URL has nothing to optimise */}
          <img src={setup.qr} alt="QR code for your authenticator app" width={200} height={200} style={{ background: '#fff', padding: 8 }} />
          <p>Can’t scan it? Enter this key instead: <code style={{ overflowWrap: 'anywhere' }}>{setup.secret}</code></p>
          <div className="field"><label htmlFor="code">6-digit code</label><input id="code" name="code" className="input" inputMode="numeric" autoComplete="one-time-code" required /></div>
          <button className="button" disabled={busy}>{busy ? 'Checking…' : 'Turn on'}</button>
        </form>
      )}
      <div role="alert">{error && <p className="alert">{error}</p>}</div>
    </section>
  );
}
