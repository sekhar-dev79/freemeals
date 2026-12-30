'use client';

import { useState } from 'react';
import { NumberField } from '@/components/tools/fields';
import { scoreNeeded } from '@/lib/processing/calculators';

const inRange = (value: string, min: number, max: number) => (value === '' || (Number(value) >= min && Number(value) <= max) ? undefined : `Enter a number from ${min} to ${max}.`);

export default function Grade() {
  const [now, setNow] = useState('');
  const [weight, setWeight] = useState('');
  const [target, setTarget] = useState('');
  const errors = [inRange(now, 0, 100), inRange(weight, 1, 100), inRange(target, 0, 100)];
  const ready = now && weight && target && !errors.some(Boolean);
  const needed = scoreNeeded(Number(now), Number(weight), Number(target));
  const best = Number(now) * (1 - Number(weight) / 100) + Number(weight);
  const up = Math.ceil(needed * 10 - 1e-9) / 10;
  return (
    <>
      <div className="controls">
        <NumberField label="Your mark so far" unit="%" value={now} onChange={setNow} min={0} max={100} error={errors[0]} hint="Your average before the final exam." />
        <NumberField label="How much the final counts" unit="%" value={weight} onChange={setWeight} min={1} max={100} error={errors[1]} hint="For example, 40 if it is 40% of the total." />
        <NumberField label="Mark you want overall" unit="%" value={target} onChange={setTarget} min={0} max={100} error={errors[2]} />
      </div>
      <div role="status">
        {ready && (
          <div className="notice">
            {needed <= 0 ? <><h2>You already have it</h2><p>Even with zero in the final, you would finish on {(Number(now) * (1 - Number(weight) / 100)).toFixed(1)}%.</p></>
            : needed > 100 ? <><h2>That isn’t possible from the final alone</h2><p>Full marks would bring you to {best.toFixed(1)}%. Ask your teacher about extra credit or retaking earlier work.</p></>
            : <><h2>You need {up}% in the final</h2><p>With full marks you would finish on {best.toFixed(1)}%.</p></>}
          </div>
        )}
      </div>
    </>
  );
}
