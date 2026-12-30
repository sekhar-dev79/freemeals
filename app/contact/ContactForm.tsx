'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { Honeypot } from '@/components/Honeypot';
import { useFocusFirstError } from '@/components/useFocusFirstError';
import type { FormResult } from '@/lib/meals/actions';
import { sendMessage, type ContactField } from './actions';
import { CONTACT_TOPICS } from './topics';

export function ContactForm() {
  const [result, setResult] = useState<FormResult<ContactField>>();
  const [sending, startSending] = useTransition();
  const form = useFocusFirstError(result);
  const errors = (result && !result.ok && result.errors) || {};
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startSending(async () => {
      try {
        setResult(await sendMessage(data));
      } catch {
        setResult({ ok: false, message: 'We could not send your message. Check your connection and try again.' });
      }
    });
  }
  if (result?.ok) return <div className="notice" role="status"><h2>Message sent</h2><p>Thank you. An admin will read it. We can only answer if you left a way to reach you.</p></div>;
  return (
    <form ref={form} className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="topic">What is it about?</label>
        <select id="topic" name="topic" className="input" defaultValue="" aria-invalid={Boolean(errors.topic)} aria-describedby="topic-error">
          <option value="" disabled>Choose one</option>
          {Object.entries(CONTACT_TOPICS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <p className="error" id="topic-error">{errors.topic}</p>
      </div>
      <div className="field">
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" className="input" rows={6} maxLength={3000} aria-invalid={Boolean(errors.message)} aria-describedby="message-error" />
        <p className="error" id="message-error">{errors.message}</p>
      </div>
      <div className="field">
        <label htmlFor="replyTo">Email or phone (optional)</label>
        <p className="hint" id="reply-hint">Only if you want an answer. Admins see it, and nobody else does.</p>
        <input id="replyTo" name="replyTo" className="input" maxLength={200} autoComplete="email" aria-invalid={Boolean(errors.replyTo)} aria-describedby="reply-hint reply-error" />
        <p className="error" id="reply-error">{errors.replyTo}</p>
      </div>
      <Honeypot />
      <div className="stack">
        <div role="alert">{result && !result.ok && <p className="alert">{result.message}</p>}</div>
        <button className="button" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>
      </div>
    </form>
  );
}
