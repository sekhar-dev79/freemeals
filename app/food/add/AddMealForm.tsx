'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition, type FormEvent } from 'react';
import { Honeypot } from '@/components/Honeypot';
import { MealFields } from '@/components/MealFields';
import { useFocusFirstError } from '@/components/useFocusFirstError';
import { submitMeal, type FormResult } from '@/lib/meals/actions';
import type { MealField } from '@/lib/meals/submission';

export function AddMealForm({ today }: { today: string }) {
  const [result, setResult] = useState<FormResult<MealField>>();
  const [sending, startSending] = useTransition();
  const errors = (result && !result.ok && result.errors) || {};
  const form = useFocusFirstError(result);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startSending(async () => {
      try {
        const next = await submitMeal(data);
        setResult(next);
        if (next.ok) window.scrollTo({ top: 0 });
      } catch {
        setResult({ ok: false, message: 'We could not send this. Check your connection and try again. Your details are still here.' });
      }
    });
  }

  if (result?.ok)
    return (
      <div className="notice" role="status">
        <h2>Thank you, we have your meal</h2>
        <p>It will appear on the site once an admin has checked it.</p>
        <Link className="button" href="/food">Browse meals</Link>
      </div>
    );
  return (
    <form ref={form} className="form" onSubmit={submit} noValidate>
      <MealFields today={today} errors={errors} />
      <div className="field">
        <label className="check" style={{ fontWeight: 400 }}><input type="checkbox" name="confirmed" aria-invalid={Boolean(errors.confirmed)} aria-describedby="confirmed-error" /><span>I confirm this meal is free, open to everyone, and that these details are true.</span></label>
        <p className="error" id="confirmed-error">{errors.confirmed}</p>
      </div>
      <Honeypot />
      <div className="stack">
        <div role="alert">{result && !result.ok && <p className="alert">{result.message}</p>}</div>
        <button className="button" disabled={sending}>{sending ? <>Sending…</> : <><Check size={20} aria-hidden="true" />Send for review</>}</button>
      </div>
    </form>
  );
}
