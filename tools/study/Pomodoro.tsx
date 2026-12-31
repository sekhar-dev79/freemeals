'use client';

import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CheckField, NumberField } from '@/components/tools/fields';
import { chime, unlockSound } from '@/lib/processing/sound';

const PHASES = { focus: 'Focus', short: 'Short break', long: 'Long break' } as const;
type Phase = keyof typeof PHASES;
const clock = (ms: number) => {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
};

export default function Pomodoro() {
  const [lengths, setLengths] = useState({ focus: '25', short: '5', long: '15' });
  const [sound, setSound] = useState(true);
  const [phase, setPhase] = useState<Phase>('focus');
  const [finished, setFinished] = useState(0);
  // Counts towards a fixed end time, so it stays right even if the browser slows a background tab.
  const [endsAt, setEndsAt] = useState<number>();
  const [left, setLeft] = useState(25 * 60_000);
  const [said, setSaid] = useState('');
  const lengthOf = (of: Phase) => Math.min(180, Math.max(1, Number(lengths[of]) || 1)) * 60_000;

  function advance(completed: boolean) {
    const done = finished + (completed && phase === 'focus' ? 1 : 0);
    const next: Phase = phase !== 'focus' ? 'focus' : done > 0 && done % 4 === 0 ? 'long' : 'short';
    setFinished(done);
    setPhase(next);
    setEndsAt(undefined);
    setLeft(lengthOf(next));
    if (completed) {
      setSaid(`${PHASES[phase]} finished. Next: ${PHASES[next].toLowerCase()}.`);
      if (sound) chime();
    }
  }
  useEffect(() => {
    if (!endsAt) return;
    const timer = setInterval(() => {
      const remaining = endsAt - Date.now();
      if (remaining <= 0) advance(true);
      else setLeft(remaining);
    }, 250);
    return () => clearInterval(timer);
  });
  useEffect(() => {
    if (!endsAt) return;
    const original = document.title;
    document.title = `${clock(left)} ${PHASES[phase]}`;
    return () => { document.title = original; };
  }, [endsAt, left, phase]);

  function toggle() {
    unlockSound();
    setSaid('');
    if (endsAt) {
      setLeft(Math.max(0, endsAt - Date.now()));
      setEndsAt(undefined);
    } else setEndsAt(Date.now() + left);
  }
  function edit(of: Phase, value: string) {
    setLengths({ ...lengths, [of]: value });
    if (of === phase && !endsAt) setLeft(Math.min(180, Math.max(1, Number(value) || 1)) * 60_000);
  }
  return (
    <>
      <div className="timer">
        <p className="timer-phase">{PHASES[phase]}</p>
        <p className="timer-clock" role="timer" aria-label={`${clock(left)} left`}>{clock(left)}</p>
        <div className="button-row">
          <button type="button" className="button" onClick={toggle}>{endsAt ? <><Pause size={20} aria-hidden="true" />Pause</> : <><Play size={20} aria-hidden="true" />Start</>}</button>
          <button type="button" className="button quiet" onClick={() => { setEndsAt(undefined); setLeft(lengthOf(phase)); }}><RotateCcw size={20} aria-hidden="true" />Reset</button>
          <button type="button" className="button quiet" onClick={() => advance(false)}><SkipForward size={20} aria-hidden="true" />Skip</button>
        </div>
        <p role="status">{said || `${finished} focus ${finished === 1 ? 'session' : 'sessions'} done`}</p>
      </div>
      <div className="controls">
        <NumberField label="Focus" unit="minutes" value={lengths.focus} onChange={(value) => edit('focus', value)} min={1} max={180} step={1} />
        <NumberField label="Short break" unit="minutes" value={lengths.short} onChange={(value) => edit('short', value)} min={1} max={180} step={1} />
        <NumberField label="Long break" unit="minutes" value={lengths.long} onChange={(value) => edit('long', value)} min={1} max={180} step={1} hint="After every fourth session." />
      </div>
      <CheckField label="Play a sound when time is up" checked={sound} onChange={setSound} />
    </>
  );
}
