'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dialog } from '@/components/Dialog';
import { refreshPublicMeals } from '@/lib/meals/actions';
import { ADMIN_COLUMNS, STATUS_LABELS, openReports, type AdminMeal, type ListingStatus } from '@/lib/meals/admin';
import { formatDate, formatDays, formatTime, formatTimestamp } from '@/lib/meals/schedule';

const LIMIT = 1000;

export function MealReview({ db }: { db: SupabaseClient }) {
  const [meals, setMeals] = useState<AdminMeal[]>();
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<ListingStatus | 'all'>('pending');
  const [sort, setSort] = useState('newest');
  const [deleting, setDeleting] = useState<AdminMeal>();

  const load = useCallback(async () => {
    const { data, error: failed } = await db.from('meals').select(ADMIN_COLUMNS).order('created_at', { ascending: false }).limit(LIMIT);
    if (failed) setError(`Could not load meals: ${failed.message}`);
    else setMeals(data as unknown as AdminMeal[]);
  }, [db]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request, not during render
    void load();
  }, [load]);

  async function run(message: string, action: PromiseLike<{ error: { message: string } | null; data: unknown[] | null }>) {
    setBusy(true);
    setError('');
    setDone('');
    const { error: failed, data } = await action;
    // The database hides rows from anyone who is no longer an admin instead of raising an error.
    if (failed || !data?.length) setError(failed?.message ?? 'Nothing was changed. Sign out, sign in again and retry.');
    else {
      setDone(message);
      await refreshPublicMeals().catch(() => {}); // The public pages catch up by themselves within a minute.
    }
    await load();
    setBusy(false);
  }
  const change = (meal: AdminMeal, message: string, values: { status: ListingStatus } | { last_verified_at: string }) =>
    run(`“${meal.title}” ${message}.`, db.from('meals').update(values).eq('id', meal.id).select('id'));
  async function remove() {
    if (!deleting) return;
    const { id, title } = deleting;
    setDeleting(undefined);
    await run(`“${title}” deleted.`, db.from('meals').delete().eq('id', id).select('id'));
  }

  const shown = useMemo(
    () =>
      (meals ?? [])
        .filter((meal) => {
          const text = [meal.title, meal.city, meal.address, meal.pincode, meal.organizer_name, meal.approved_by_email].join(' ').toLowerCase();
          return text.includes(query.toLowerCase()) && (status === 'all' || meal.status === status);
        })
        .sort((a, b) =>
          sort === 'oldest' ? a.created_at.localeCompare(b.created_at)
          : sort === 'stale' ? (a.last_verified_at ?? '').localeCompare(b.last_verified_at ?? '')
          : b.created_at.localeCompare(a.created_at)),
    [meals, query, status, sort],
  );
  const count = (value: ListingStatus) => (meals ? ` (${meals.filter((meal) => meal.status === value).length})` : '');

  return (
    <>
      <div className="filters">
        <div className="field"><label htmlFor="search">Search</label><input id="search" type="search" className="input" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" className="input" value={status} onChange={(e) => setStatus(e.target.value as ListingStatus | 'all')}>
            {(Object.keys(STATUS_LABELS) as ListingStatus[]).map((value) => <option key={value} value={value}>{STATUS_LABELS[value]}{count(value)}</option>)}
            <option value="all">All</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="order">Sort by</label>
          <select id="order" className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="stale">Longest since verified</option>
          </select>
        </div>
      </div>
      <div role="alert">{error && <p className="alert">{error}</p>}</div>
      <p role="status" className="admin-status">{done || (!meals && !error && 'Loading meals…')}</p>
      {meals && meals.length === LIMIT && <p className="hint">Showing the newest {LIMIT} listings.</p>}
      {meals && shown.length === 0 && <p className="notice">{status === 'pending' && !query ? 'Nothing is waiting for review.' : 'No meals match.'}</p>}
      <ul className="admin-list">
        {shown.map((meal) => (
          <li className="admin-row" key={meal.id}>
            <div>
              <span className="tag">{STATUS_LABELS[meal.status]}</span>
              <h2>{meal.title}</h2>
              <p>{meal.address}, {meal.city} {meal.pincode} · <a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${meal.latitude},${meal.longitude}`} target="_blank" rel="noreferrer">Map</a></p>
              <p>{formatDays(meal.days_of_week ?? undefined) ?? formatDate(meal.event_date)}, {formatTime(meal.start_time)}{meal.end_time && ` – ${formatTime(meal.end_time)}`} · {meal.organizer_name ?? 'No organiser'}</p>
              {meal.description && <p className="muted">{meal.description}</p>}
              {meal.meal_contacts && <p>Contact: {meal.meal_contacts.contact} ({meal.meal_contacts.show_publicly ? 'public' : 'private'})</p>}
              <p className="muted">
                Added {formatTimestamp(meal.created_at)}
                {meal.last_verified_at && ` · Verified ${formatTimestamp(meal.last_verified_at)}`}
                {meal.approved_by_email && ` · Approved by ${meal.approved_by_email}`}
              </p>
              {openReports(meal) > 0 && <p><Link className="text-link" href="/admin/reports">{openReports(meal) === 1 ? '1 open report' : `${openReports(meal)} open reports`}</Link></p>}
            </div>
            <div className="button-row">
              {(meal.status === 'pending' || meal.status === 'rejected') && <button type="button" className="button" disabled={busy} onClick={() => change(meal, 'approved and now public', { status: 'approved' })}>Approve</button>}
              {meal.status === 'pending' && <button type="button" className="button quiet" disabled={busy} onClick={() => change(meal, 'rejected', { status: 'rejected' })}>Reject</button>}
              {meal.status === 'approved' && <button type="button" className="button" disabled={busy} onClick={() => change(meal, 'verified today', { last_verified_at: new Date().toISOString() })}>Mark verified today</button>}
              {meal.status === 'approved' && <button type="button" className="button quiet" disabled={busy} onClick={() => change(meal, 'closed', { status: 'expired' })}>Close</button>}
              {meal.status === 'expired' && <button type="button" className="button" disabled={busy} onClick={() => change(meal, 'reopened and marked verified', { status: 'approved' })}>Reopen</button>}
              <Link className="button quiet" href={`/admin/meals/${meal.id}`}>Edit</Link>
              <button type="button" className="button quiet" disabled={busy} onClick={() => setDeleting(meal)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={Boolean(deleting)} title="Delete this meal?" onClose={() => setDeleting(undefined)}>
        <div className="stack">
          <p>“{deleting?.title}”, its contact and any reports about it will be permanently removed. If the meal has only stopped running, close it instead.</p>
          <div className="button-row">
            <button type="button" className="button danger" onClick={remove}>Delete meal</button>
            <button type="button" className="button quiet" onClick={() => setDeleting(undefined)}>Keep it</button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
