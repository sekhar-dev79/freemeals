'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { REPORT_REASONS, type ReportReason } from '@/lib/meals/types';

interface Report {
  id: string;
  reason: string;
  description: string | null;
  created_at: string;
  status: string;
  meals: { title: string } | null;
}

export function ReportList({ db }: { db: SupabaseClient }) {
  const [reports, setReports] = useState<Report[]>();
  const [error, setError] = useState('');
  useEffect(() => {
    void db
      .from('meal_reports')
      .select('id,reason,description,created_at,status,meals(title)')
      .order('created_at', { ascending: false })
      .then(({ data, error: failed }) => {
        if (failed) setError(`Could not load reports: ${failed.message}`);
        else setReports(data as unknown as Report[]);
      });
  }, [db]);

  if (error) return <p className="alert" role="alert">{error}</p>;
  if (!reports) return <p role="status">Loading reports…</p>;
  if (!reports.length) return <p className="notice">No reports yet.</p>;
  return (
    <ul className="admin-list">
      {reports.map((report) => (
        <li className="admin-row" key={report.id}>
          <div>
            <span className="tag">{REPORT_REASONS[report.reason as ReportReason] ?? report.reason}</span>
            <h2 style={{ fontSize: 'var(--step-1)', marginTop: '0.5rem' }}>{report.meals?.title ?? 'Deleted meal'}</h2>
            <p>{report.description ?? 'No details given.'}</p>
            <p className="muted">{new Date(report.created_at).toLocaleString('en-IN')} · {report.status}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
