'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { CONTACT_TOPICS } from '@/app/contact/topics';
import { formatTimestamp } from '@/lib/meals/schedule';

interface Message {
  id: string;
  topic: keyof typeof CONTACT_TOPICS;
  message: string;
  reply_to: string | null;
  status: 'open' | 'done';
  created_at: string;
}

export function MessageList({ db }: { db: SupabaseClient }) {
  const [messages, setMessages] = useState<Message[]>();
  const [show, setShow] = useState<'open' | 'done'>('open');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const { data, error: failed } = await db.from('contact_messages').select('*').eq('status', show).order('created_at', { ascending: false }).limit(500);
    if (failed) setError(`Could not load messages: ${failed.message}`);
    else setMessages(data as Message[]);
  }, [db, show]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request, not during render
    void load();
  }, [load]);
  async function run(action: PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>) {
    setBusy(true);
    setError('');
    const { data, error: failed } = await action;
    if (failed || !data?.length) setError(failed?.message ?? 'Nothing was changed. Sign out, sign in again and retry.');
    await load();
    setBusy(false);
  }
  return (
    <>
      <div className="filters"><div className="field"><label htmlFor="show">Show</label><select id="show" className="input" value={show} onChange={(event) => setShow(event.target.value as typeof show)}><option value="open">Open</option><option value="done">Done</option></select></div></div>
      <div role="alert">{error && <p className="alert">{error}</p>}</div>
      {!messages && !error && <p role="status">Loading messages…</p>}
      {messages?.length === 0 && <p className="notice">{show === 'open' ? 'No open messages.' : 'Nothing here yet.'}</p>}
      <ul className="admin-list">
        {messages?.map((message) => (
          <li className="admin-row" key={message.id}>
            <div>
              <span className="tag">{CONTACT_TOPICS[message.topic]}</span>
              <p style={{ whiteSpace: 'pre-wrap', marginTop: '0.5rem' }}>{message.message}</p>
              <p>{message.reply_to ? `Reply to: ${message.reply_to}` : 'No reply wanted'}</p>
              <p className="muted">Sent {formatTimestamp(message.created_at)}</p>
            </div>
            <div className="button-row">
              <button type="button" className="button" disabled={busy} onClick={() => run(db.from('contact_messages').update({ status: message.status === 'open' ? 'done' : 'open' }).eq('id', message.id).select('id'))}>{message.status === 'open' ? 'Mark done' : 'Reopen'}</button>
              {message.status === 'done' && <button type="button" className="button quiet" disabled={busy} onClick={() => run(db.from('contact_messages').delete().eq('id', message.id).select('id'))}>Delete for good</button>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
