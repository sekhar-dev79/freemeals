'use client';

import { useState } from 'react';
import { Choices, NumberField, SelectField, Stats } from '@/components/tools/fields';
import { toCgpa, toPercentage, type Conversion } from '@/lib/processing/calculators';

const RULES = { ten: { minus: 0, times: 10, plus: 0 }, nine: { minus: 0, times: 9.5, plus: 0 }, offset: { minus: 0.75, times: 10, plus: 0 }, mumbai: { minus: 0, times: 7.1, plus: 11 } } satisfies Record<string, Conversion>;

export default function CgpaPercentage() {
  const [way, setWay] = useState<'percent' | 'cgpa'>('percent');
  const [value, setValue] = useState('');
  const [rule, setRule] = useState<keyof typeof RULES | 'custom'>('nine');
  const [custom, setCustom] = useState({ minus: '0', times: '9.5', plus: '0' });
  const number = Number(value);
  const max = way === 'percent' ? 10 : 100;
  const error = value && !(number >= 0 && number <= max) ? `Enter a number from 0 to ${max}.` : undefined;
  const conversion = rule === 'custom' ? { minus: Number(custom.minus), times: Number(custom.times), plus: Number(custom.plus) } : RULES[rule];
  const answer = way === 'percent' ? toPercentage(number, conversion) : toCgpa(number, conversion);
  const usable = value && !error && Number.isFinite(answer);
  return (
    <>
      <Choices label="Convert" value={way} onChange={(next) => { setWay(next); setValue(''); }} options={{ percent: 'CGPA to percentage', cgpa: 'Percentage to CGPA' }} />
      <div className="controls">
        <NumberField label={way === 'percent' ? 'CGPA' : 'Percentage'} value={value} onChange={setValue} min={0} max={max} error={error} />
        <SelectField label="Formula" value={rule} onChange={setRule} hint="Use the one printed on your marksheet or your university’s site." options={{ nine: 'CGPA × 9.5', ten: 'CGPA × 10', offset: '(CGPA − 0.75) × 10', mumbai: 'CGPA × 7.1 + 11', custom: 'My own formula' }} />
      </div>
      {rule === 'custom' && (
        <fieldset className="panel"><legend className="visually-hidden">Your formula</legend><p>Percentage = (CGPA − <strong>a</strong>) × <strong>b</strong> + <strong>c</strong></p>
          <div className="controls">{([['minus', 'a, taken away first'], ['times', 'b, multiplied by'], ['plus', 'c, added at the end']] as const).map(([key, label]) => <NumberField key={key} label={label} value={custom[key]} onChange={(next) => setCustom({ ...custom, [key]: next })} />)}</div>
        </fieldset>
      )}
      <div role="status">{usable && <Stats items={[[way === 'percent' ? 'Percentage' : 'CGPA', way === 'percent' ? `${Number(answer.toFixed(2))}%` : Number(answer.toFixed(2))]]} />}{usable && (answer < 0 || answer > (way === 'percent' ? 100 : 10)) && <p>That is outside the usual range, so check the formula.</p>}</div>
    </>
  );
}
