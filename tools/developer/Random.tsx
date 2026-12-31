'use client';

import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { CheckField, Choices, CopyButton, NumberField, RangeField } from '@/components/tools/fields';
import { createPassword, randomNumbers, type CharacterSet } from '@/lib/processing/developer';
import { friendlyMessage } from '@/lib/processing/errors';

const SETS: Record<CharacterSet, string> = { lower: 'Small letters', upper: 'Capital letters', digits: 'Numbers', symbols: 'Symbols' };
const strength = (bits: number) => (bits < 50 ? 'Weak. Make it longer.' : bits < 75 ? 'Good for most accounts.' : 'Very strong.');

export default function Random() {
  const [kind, setKind] = useState<'password' | 'numbers'>('password');
  return (
    <>
      <Choices label="What do you need?" value={kind} onChange={setKind} options={{ password: 'A password', numbers: 'Random numbers' }} />
      {kind === 'password' ? <Password /> : <Numbers />}
    </>
  );
}

function Password() {
  const [length, setLength] = useState(16);
  const [sets, setSets] = useState<CharacterSet[]>(['lower', 'upper', 'digits', 'symbols']);
  const [skip, setSkip] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof createPassword>>();
  return (
    <>
      <RangeField label="Length" value={length} onChange={setLength} min={8} max={64} />
      <div className="controls">
        {(Object.entries(SETS) as [CharacterSet, string][]).map(([set, label]) => <CheckField key={set} label={label} checked={sets.includes(set)} onChange={(on) => setSets(on ? [...sets, set] : sets.filter((other) => other !== set))} />)}
        <CheckField label="Skip look-alikes such as l, 1 and O" checked={skip} onChange={setSkip} />
      </div>
      <div><button type="button" className="button" disabled={!sets.length} onClick={() => setResult(createPassword(length, sets, skip))}><RefreshCw size={20} aria-hidden="true" />{result ? 'Create another' : 'Create password'}</button></div>
      {result && <section className="result" aria-label="Result"><p className="answer mono" role="status">{result.password}</p><p>{strength(result.bits)}</p><div><CopyButton text={result.password} label="Copy password" /></div></section>}
    </>
  );
}

function Numbers() {
  const [from, setFrom] = useState('1');
  const [to, setTo] = useState('100');
  const [count, setCount] = useState('1');
  const [unique, setUnique] = useState(true);
  const [result, setResult] = useState<number[]>();
  const [error, setError] = useState('');
  const whole = (value: string) => (/^-?\d{1,15}$/.test(value) ? undefined : 'Enter a whole number.');
  const errors = [whole(from), whole(to) ?? (Number(to) < Number(from) ? 'This must be larger than the first number.' : undefined), /^\d+$/.test(count) && Number(count) >= 1 && Number(count) <= 10_000 ? undefined : 'Enter a number from 1 to 10,000.'];
  function draw() {
    try {
      setResult(randomNumbers(Number(from), Number(to), Number(count), unique));
      setError('');
    } catch (problem) {
      setResult(undefined);
      setError(friendlyMessage(problem));
    }
  }
  return (
    <>
      <div className="controls">
        <NumberField label="From" value={from} onChange={setFrom} step={1} error={errors[0]} />
        <NumberField label="To" value={to} onChange={setTo} step={1} error={errors[1]} />
        <NumberField label="How many?" value={count} onChange={setCount} min={1} step={1} error={errors[2]} />
      </div>
      <CheckField label="Never repeat a number" checked={unique} onChange={setUnique} />
      <div><button type="button" className="button" disabled={errors.some(Boolean)} onClick={draw}><RefreshCw size={20} aria-hidden="true" />{result ? 'Draw again' : 'Draw numbers'}</button></div>
      <div role="alert">{error && <p className="alert">{error}</p>}</div>
      {result && <section className="result" aria-label="Result"><p className={result.length < 8 ? 'answer' : 'marked'} role="status" tabIndex={result.length < 8 ? undefined : 0}>{result.join(', ')}</p><div><CopyButton text={result.join('\n')} label="Copy" /></div></section>}
    </>
  );
}
