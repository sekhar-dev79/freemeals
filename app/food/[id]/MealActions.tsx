'use client';

import { Bookmark, CalendarPlus, Flag, Share2 } from 'lucide-react';
import { useEffect, useState, useTransition, type FormEvent } from 'react';
import { Dialog } from '@/components/Dialog';
import { Honeypot } from '@/components/Honeypot';
import { useSavedMeals } from '@/components/useSavedMeals';
import { saveFile } from '@/lib/processing/files';
import { mealCalendar } from '@/lib/meals/calendar';
import { reportMeal, type FormResult } from '@/lib/meals/actions';
import { REPORT_REASONS, type Meal } from '@/lib/meals/types';

export function MealActions({ meal, ended }: { meal: Meal; ended: boolean }) {
  const { id, title } = meal;
  const { saved, toggle } = useSavedMeals();
  const isSaved = saved.includes(id);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<FormResult<'reason' | 'description'>>();
  const [toast, setToast] = useState('');
  const [sending, startSending] = useTransition();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function share() {
    const url = window.location.href;
    if (navigator.share) return navigator.share({ title, url }).catch(() => {}); // Closing the share sheet is not an error.
    try {
      await navigator.clipboard.writeText(url);
      setToast('Link copied');
    } catch {
      setToast('Could not copy the link. Copy it from the address bar.');
    }
  }
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    form.set('mealId', id);
    startSending(async () => {
      try {
        setResult(await reportMeal(form));
      } catch {
        setResult({ ok: false, message: 'We could not send this report. Check your connection and try again.' });
      }
    });
  }
  const errors = result && !result.ok ? result.errors : undefined;

  return (
    <>
      {!ended && <button type="button" className="button quiet" onClick={() => saveFile({ name: 'meal.ics', blob: new Blob([mealCalendar(meal, window.location.href, Date.now())], { type: 'text/calendar' }) })}><CalendarPlus size={20} aria-hidden="true" />Add to calendar</button>}
      <button type="button" className="button quiet" aria-pressed={isSaved} onClick={() => { toggle(id); setToast(isSaved ? 'Removed from your saved meals' : 'Saved on this device'); }}><Bookmark size={20} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />{isSaved ? 'Saved' : 'Save'}</button>
      <button type="button" className="button quiet" onClick={share}><Share2 size={20} aria-hidden="true" />Share</button>
      <button type="button" className="button quiet" onClick={() => { setResult(undefined); setOpen(true); }}><Flag size={20} aria-hidden="true" />Report a problem</button>
      <div className="toast" role="status">{toast}</div>
      <Dialog open={open} title={result?.ok ? 'Report sent' : 'Report a problem'} onClose={() => setOpen(false)}>
        {result?.ok ? (
          <div className="stack">
            <p role="status">Thank you. An admin will check this listing and correct or remove it if needed.</p>
            <button type="button" className="button" onClick={() => setOpen(false)}>Done</button>
          </div>
        ) : (
          <form className="form" onSubmit={send} noValidate>
            <p>Only admins can see your report. We don’t ask who you are.</p>
            <div className="field">
              <label htmlFor="reason">What is wrong?</label>
              <select id="reason" name="reason" className="input" defaultValue="" aria-invalid={Boolean(errors?.reason)} aria-describedby="reason-error">
                <option value="" disabled>Choose one</option>
                {Object.entries(REPORT_REASONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <p className="error" id="reason-error" role="alert">{errors?.reason}</p>
            </div>
            <div className="field">
              <label htmlFor="description">Details (optional)</label>
              <textarea id="description" name="description" className="input" rows={3} maxLength={1000} />
            </div>
            <Honeypot />
            {result && !result.ok && !errors && <p className="alert" role="alert">{result.message}</p>}
            <button className="button" disabled={sending}>{sending ? 'Sending…' : 'Send report'}</button>
          </form>
        )}
      </Dialog>
    </>
  );
}
