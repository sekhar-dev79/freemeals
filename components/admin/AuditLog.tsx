'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { describeAction, describeChanges, type AuditEntry } from '@/lib/meals/admin';

const PAGE = 100;

export function AuditLog({ db }: { db: SupabaseClient }) {
  const [entries, setEntries] = useState<AuditEntry[]>();
  const [limit, setLimit] = useState(PAGE);
  const [error, setError] = useState('');
  useEffect(() => {
    void db.from('admin_audit_log').select('*').order('created_at', { ascending: false }).limit(limit).then(({ data, error: failed }) => {
      if (failed) setError(`Could not load the log: ${failed.message}`);
      else setEntries(data as AuditEntry[]);
    });
  }, [db, limit]);

  if (error) return <p className="alert" role="alert">{error}</p>;
  if (!entries) return <p role="status">Loading the log…</p>;
  if (!entries.length) return <p className="notice">Nothing has been logged yet.</p>;
  return (
    <>
      <ul className="admin-list">
        {entries.map((entry) => (
          <li className="admin-row" key={entry.id}>
            <div>
              <h2>{describeAction(entry.action)}</h2>
              <p>{entry.meal_title}</p>
              {describeChanges(entry.changes).map((line) => <p key={line}>{line}</p>)}
              <p className="muted">{new Date(entry.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })} · {entry.admin_email}</p>
            </div>
          </li>
        ))}
      </ul>
      {entries.length === limit && <p style={{ marginTop: '1rem' }}><button type="button" className="button quiet" onClick={() => setLimit(limit + PAGE)}>Show older entries</button></p>}
    </>
  );
}
