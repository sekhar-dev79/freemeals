'use client';

import { useState, useSyncExternalStore } from 'react';
import { Choices, Stats, TextField } from '@/components/tools/fields';
import { dateSpan, describeSpan, plural } from '@/lib/processing/calculators';

const localToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const never = () => () => {};

export default function Dates() {
  const today = useSyncExternalStore(never, localToday, () => '');
  const [mode, setMode] = useState<'age' | 'between'>('age');
  const [from, setFrom] = useState('');
  const [chosenTo, setTo] = useState<string>();
  const to = chosenTo ?? today;
  const valid = /^\d{4}-/.test(from) && /^\d{4}-/.test(to);
  const early = mode === 'age' && valid && from > to;
  const span = valid && !early ? dateSpan(from, to) : undefined;
  const nextYear = span && mode === 'age' ? (span.years + 1) * 12 : 0;
  let birthday: string | undefined;
  if (span && nextYear) {
    const [y, m, d] = from.split('-').map(Number);
    const next = new Date(Date.UTC(y! + span.years + 1, m! - 1, 1));
    next.setUTCDate(Math.min(d!, new Date(Date.UTC(next.getUTCFullYear(), m!, 0)).getUTCDate()));
    birthday = plural(dateSpan(to, next.toISOString().slice(0, 10)).totalDays, 'day');
  }
  return (
    <>
      <Choices label="What do you want to know?" value={mode} onChange={setMode} options={{ age: 'Age on a date', between: 'Time between two dates' }} />
      <div className="controls">
        <TextField type="date" label={mode === 'age' ? 'Date of birth' : 'From'} value={from} onChange={setFrom} error={early ? 'This is after the other date.' : undefined} />
        <TextField type="date" label={mode === 'age' ? 'Age on' : 'To'} value={to} onChange={setTo} hint={mode === 'age' ? 'Many exam forms ask for your age on a fixed date.' : undefined} />
      </div>
      <div role="status">
        {span && <Stats items={[[mode === 'age' ? 'Age' : 'Difference', describeSpan(span)], ['In days', span.totalDays.toLocaleString('en-IN')], ['In weeks', `${Math.floor(span.totalDays / 7).toLocaleString('en-IN')}${span.totalDays % 7 ? ` and ${plural(span.totalDays % 7, 'day')}` : ''}`], ...(birthday ? [['To the next birthday', birthday] as [string, string]] : [])]} />}
      </div>
    </>
  );
}
