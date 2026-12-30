'use client';

import { useState } from 'react';
import { NumberField, Stats } from '@/components/tools/fields';
import { attendance } from '@/lib/processing/calculators';

const whole = (value: string) => (value === '' || /^\d+$/.test(value) ? undefined : 'Enter a whole number.');

export default function Attendance() {
  const [attended, setAttended] = useState('');
  const [held, setHeld] = useState('');
  const [required, setRequired] = useState('75');
  const need = Number(required);
  const errors = [whole(attended) ?? (attended && held && Number(attended) > Number(held) ? 'This can’t be more than the classes held.' : undefined), whole(held), need > 0 && need <= 100 ? undefined : 'Enter a number from 1 to 100.'];
  const ready = attended && Number(held) > 0 && !errors.some(Boolean);
  const { percent, canMiss, mustAttend } = attendance(Number(attended), Number(held), need);
  return (
    <>
      <div className="controls">
        <NumberField label="Classes you attended" value={attended} onChange={setAttended} min={0} step={1} error={errors[0]} />
        <NumberField label="Classes held so far" value={held} onChange={setHeld} min={0} step={1} error={errors[1]} />
        <NumberField label="Attendance required" unit="%" value={required} onChange={setRequired} min={1} max={100} error={errors[2]} />
      </div>
      <div role="status" className="stack" style={{ justifyItems: 'stretch' }}>
        {ready && (
          <>
            <Stats items={[['Your attendance', `${Number(percent.toFixed(2))}%`]]} />
            <div className="notice">
              {mustAttend === Infinity ? <><h2>100% is out of reach</h2><p>You have already missed a class.</p></>
              : mustAttend > 0 ? <><h2>Attend the next {mustAttend === 1 ? 'class' : `${mustAttend.toLocaleString('en-IN')} classes`}</h2><p>Go to all of them without a break to reach {need}%.</p></>
              : canMiss > 0 ? <><h2>You can miss {canMiss} {canMiss === 1 ? 'class' : 'classes'}</h2><p>That is the most you can miss in a row and still have {need}%.</p></>
              : <><h2>You can’t miss the next class</h2><p>You have {need}% now, and one absence would take you below it.</p></>}
            </div>
          </>
        )}
      </div>
    </>
  );
}
