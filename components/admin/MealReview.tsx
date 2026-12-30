'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dialog } from '@/components/Dialog';
import type { MealRow } from '@/lib/meals/row';
import { formatDate, formatDays, formatTime } from '@/lib/meals/schedule';

type AdminMeal = Omit<MealRow, 'meal_contacts'> & {
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  approved_by_email: string | null;
  meal_contacts?: { contact: string; show_publicly: boolean } | null;
};

export function MealReview({ db }: { db: SupabaseClient }) {
  const [meals, setMeals] = useState<AdminMeal[]>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [deleting, setDeleting] = useState<AdminMeal>();

  const load = useCallback(async () => {
    const list = (columns: string) => db.from('meals').select(columns).order('created_at', { ascending: false });
    let { data, error: failed } = await list('*,meal_contacts(contact,show_publicly)');
    // The contacts table arrives with migration 009.
    if (failed?.code === 'PGRST200') ({ data, error: failed } = await list('*'));
    if (failed) setError(`Could not load meals: ${failed.message}`);
    else {
      setError('');
      setMeals(data as unknown as AdminMeal[]);
    }
  }, [db]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request, not during render
    void load();
  }, [load]);

  async function run(action: PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    const { error: failed } = await action;
    await load();
    if (failed) setError(failed.message);
    setBusy(false);
  }
  const setMealStatus = (id: string, next: 'approved' | 'rejected') =>
    run(db.from('meals').update({ status: next, updated_at: new Date().toISOString() }).eq('id', id));
  async function remove() {
    if (!deleting) return;
    const { id } = deleting;
    setDeleting(undefined);
    await run(db.from('meals').delete().eq('id', id));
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
          : sort === 'approved' ? (b.approved_at ?? '').localeCompare(a.approved_at ?? '')
          : b.created_at.localeCompare(a.created_at)),
    [meals, query, status, sort],
  );

  return (
    <>
      <div className="filters">
        <div className="field"><label htmlFor="search">Search</label><input id="search" type="search" className="input" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="expired">Closed</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="order">Sort by</label>
          <select id="order" className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option><option value="oldest">Oldest</option><option value="approved">Recently approved</option>
          </select>
        </div>
      </div>
      <div role="alert">{error && <p className="alert">{error}</p>}</div>
      {!meals && !error && <p role="status">Loading meals…</p>}
      {meals && shown.length === 0 && <p className="notice">No meals match.</p>}
      <ul className="admin-list">
        {shown.map((meal) => (
          <li className="admin-row" key={meal.id}>
            <div>
              <span className="tag">{meal.status}</span>
              <h2 style={{ fontSize: 'var(--step-1)', marginTop: '0.5rem' }}>{meal.title}</h2>
              <p>{meal.address}, {meal.city} {meal.pincode}</p>
              <p>{formatDays(meal.days_of_week ?? undefined) ?? formatDate(meal.event_date)}, {formatTime(meal.start_time)}{meal.end_time && ` – ${formatTime(meal.end_time)}`} · {meal.organizer_name ?? 'No organiser'}</p>
              {meal.description && <p className="muted">{meal.description}</p>}
              {meal.meal_contacts && <p>Contact: {meal.meal_contacts.contact} ({meal.meal_contacts.show_publicly ? 'public' : 'private'})</p>}
              {meal.approved_at && <p className="muted">Approved by {meal.approved_by_email} on {new Date(meal.approved_at).toLocaleString('en-IN')}</p>}
            </div>
            <div className="button-row">
              {meal.status === 'pending' && (
                <>
                  <button type="button" className="button" disabled={busy} onClick={() => setMealStatus(meal.id, 'approved')}>Approve</button>
                  <button type="button" className="button quiet" disabled={busy} onClick={() => setMealStatus(meal.id, 'rejected')}>Reject</button>
                </>
              )}
              <button type="button" className="button quiet" disabled={busy} onClick={() => setDeleting(meal)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={Boolean(deleting)} title="Delete this meal?" onClose={() => setDeleting(undefined)}>
        <div className="stack">
          <p>“{deleting?.title}” and any reports about it will be permanently removed. The deletion is recorded in the moderation log.</p>
          <div className="button-row">
            <button type="button" className="button danger" onClick={remove}>Delete meal</button>
            <button type="button" className="button quiet" onClick={() => setDeleting(undefined)}>Keep it</button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
