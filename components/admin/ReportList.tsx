'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { STATUS_LABELS, type ListingStatus } from '@/lib/meals/admin';
import { formatTimestamp } from '@/lib/meals/schedule';
import { REPORT_REASONS, type ReportReason } from '@/lib/meals/types';

type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';
interface Report {
  id: string;
  reason: string;
  description: string | null;
  created_at: string;
  status: ReportStatus;
  meals: { id: string; title: string; status: ListingStatus } | null;
}
const LABELS: Record<ReportStatus, string> = { pending: 'Open', reviewed: 'Open', resolved: 'Fixed', dismissed: 'Dismissed' };

export function ReportList({ db }: { db: SupabaseClient }) {
  const [reports, setReports] = useState<Report[]>();
  const [show, setShow] = useState<'open' | 'all'>('open');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    let list = db.from('meal_reports').select('id,reason,description,created_at,status,meals(id,title,status)').order('created_at', { ascending: false }).limit(500);
    if (show === 'open') list = list.in('status', ['pending', 'reviewed']);
    const { data, error: failed } = await list;
    if (failed) setError(`Could not load reports: ${failed.message}`);
    else setReports(data as unknown as Report[]);
  }, [db, show]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request, not during render
    void load();
  }, [load]);

  async function change(id: string, status: ReportStatus) {
    setBusy(true);
    setError('');
    const { data, error: failed } = await db.from('meal_reports').update({ status }).eq('id', id).select('id');
    if (failed || !data.length) setError(failed?.message ?? 'Nothing was changed. Sign out, sign in again and retry.');
    await load();
    setBusy(false);
  }

  return (
    <>
      <div className="filters">
        <div className="field">
          <label htmlFor="show">Show</label>
          <select id="show" className="input" value={show} onChange={(e) => setShow(e.target.value as typeof show)}><option value="open">Open reports</option><option value="all">All reports</option></select>
        </div>
      </div>
      <div role="alert">{error && <p className="alert">{error}</p>}</div>
      {!reports && !error && <p role="status">Loading reports…</p>}
      {reports?.length === 0 && <p className="notice">{show === 'open' ? 'No open reports.' : 'No reports yet.'}</p>}
      <ul className="admin-list">
        {reports?.map((report) => (
          <li className="admin-row" key={report.id}>
            <div>
              <span className="tag">{LABELS[report.status]}</span>
              <h2>{REPORT_REASONS[report.reason as ReportReason] ?? report.reason}</h2>
              {report.meals && <p>{report.meals.title} ({STATUS_LABELS[report.meals.status].toLowerCase()})</p>}
              {report.description && <p>{report.description}</p>}
              <p className="muted">Reported {formatTimestamp(report.created_at)}</p>
            </div>
            <div className="button-row">
              {report.meals && <Link className="button quiet" href={`/admin/meals/${report.meals.id}`}>Edit listing</Link>}
              {LABELS[report.status] === 'Open' ? (
                <>
                  <button type="button" className="button" disabled={busy} onClick={() => change(report.id, 'resolved')}>Mark fixed</button>
                  <button type="button" className="button quiet" disabled={busy} onClick={() => change(report.id, 'dismissed')}>Dismiss</button>
                </>
              ) : (
                <button type="button" className="button quiet" disabled={busy} onClick={() => change(report.id, 'pending')}>Reopen</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
