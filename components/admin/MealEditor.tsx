'use client';

import type { SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { MealFields } from '@/components/MealFields';
import { useFocusFirstError } from '@/components/useFocusFirstError';
import { refreshPublicMeals } from '@/lib/meals/actions';
import { ADMIN_COLUMNS, toDraft, type AdminMeal } from '@/lib/meals/admin';
import { fieldErrors, parseMealForm, toColumns, type FieldErrors, type MealField } from '@/lib/meals/submission';

export function MealEditor({ db, id }: { db: SupabaseClient; id: string }) {
  const router = useRouter();
  const [meal, setMeal] = useState<AdminMeal | null>();
  const [errors, setErrors] = useState<FieldErrors<MealField>>({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const form = useFocusFirstError(errors);

  useEffect(() => {
    void db.from('meals').select(ADMIN_COLUMNS).eq('id', id).maybeSingle().then(({ data }) => setMeal(data as unknown as AdminMeal | null));
  }, [db, id]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseMealForm(new FormData(event.currentTarget), { editing: true });
    setErrors(parsed.success ? {} : fieldErrors(parsed.error));
    setMessage(parsed.success ? '' : 'Check the highlighted fields.');
    if (!parsed.success) return;
    setBusy(true);
    const saved = await db.from('meals').update(toColumns(parsed.data)).eq('id', id).select('id');
    const { contact, contactPublic } = parsed.data;
    const contactSaved = saved.error || !saved.data?.length
      ? undefined
      : contact
        ? await db.from('meal_contacts').upsert({ meal_id: id, contact, show_publicly: contactPublic })
        : await db.from('meal_contacts').delete().eq('meal_id', id);
    setBusy(false);
    if (!contactSaved) return setMessage(saved.error?.message ?? 'Nothing was saved. Sign out, sign in again and retry.');
    if (contactSaved.error) return setMessage(`The listing was saved, but the contact was not: ${contactSaved.error.message}`);
    await refreshPublicMeals().catch(() => {});
    router.push('/admin');
  }

  if (meal === undefined) return <p role="status">Loading the listing…</p>;
  if (!meal) return <p className="notice">This listing doesn’t exist any more.</p>;
  return (
    <form ref={form} className="form narrow" onSubmit={save} noValidate>
      <MealFields today="" errors={errors} initial={toDraft(meal)} />
      <div role="alert">{message && <p className="alert">{message}</p>}</div>
      <div className="button-row">
        <button className="button" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
        <Link className="button quiet" href="/admin">Cancel</Link>
      </div>
    </form>
  );
}
