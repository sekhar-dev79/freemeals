'use client';

import { Check, Copy, RotateCcw } from 'lucide-react';
import { useId, useState, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { useStartOver } from './ToolFrame';

export function SelectField<T extends string>({ label, value, onChange, options, hint }: { label: string; value: T; onChange: (value: T) => void; options: Record<T, string>; hint?: string }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="input" value={value} aria-describedby={hint && `${id}-hint`} onChange={(event) => onChange(event.target.value as T)}>
        {(Object.entries(options) as [T, string][]).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </select>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

/** Keeps what was typed as text, so half-typed numbers like "1." aren't disturbed. */
export function NumberField({ label, value, onChange, unit, error, hint, min, max, step = 'any' }: { label: string; value: string; onChange: (value: string) => void; unit?: string; error?: string; hint?: string; min?: number; max?: number; step?: number | 'any' }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}{unit && <span className="unit"> ({unit})</span>}</label>
      <input id={id} className="input" type="number" inputMode="decimal" min={min} max={max} step={step} value={value} aria-invalid={Boolean(error)} aria-describedby={`${id}-note`} onChange={(event) => onChange(event.target.value)} />
      <p className={error ? 'error' : 'hint'} id={`${id}-note`}>{error ?? hint}</p>
    </div>
  );
}

export function TextField({ label, value, onChange, error, hint, ...rest }: { label: string; value: string; onChange: (value: string) => void; error?: string; hint?: string; placeholder?: string; type?: 'text' | 'date' | 'url' | 'time'; maxLength?: number }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" type="text" autoComplete="off" {...rest} value={value} aria-invalid={Boolean(error)} aria-describedby={`${id}-note`} onChange={(event) => onChange(event.target.value)} />
      <p className={error ? 'error' : 'hint'} id={`${id}-note`}>{error ?? hint}</p>
    </div>
  );
}

export function TextArea({ label, value, onChange, rows = 8, error, mono, ...rest }: { label: string; value: string; onChange?: (value: string) => void; error?: string; mono?: boolean } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'>) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} className={mono ? 'input mono' : 'input'} rows={rows} readOnly={!onChange} spellCheck={!mono} value={value} aria-invalid={Boolean(error)} aria-describedby={`${id}-error`} onChange={(event) => onChange?.(event.target.value)} {...rest} />
      <p className="error" id={`${id}-error`} role="alert">{error}</p>
    </div>
  );
}

export const CheckField = ({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (checked: boolean) => void }) => (
  <label className="check"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /><span>{label}</span></label>
);

export function Choices<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: Record<T, string> }) {
  const name = useId();
  return (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="choices">
        {(Object.entries(options) as [T, string][]).map(([key, text]) => (
          <label className="choice" key={key}><input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} />{text}</label>
        ))}
      </div>
    </fieldset>
  );
}

export function RangeField({ label, value, onChange, min, max, step = 1, unit = '' }: { label: string; value: number; onChange: (value: number) => void; min: number; max: number; step?: number; unit?: string }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}: <output htmlFor={id}>{value}{unit}</output></label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={`${value}${unit}`} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  );
}

export function CopyButton({ text, label = 'Copy', quiet = false }: { text: string; label?: string; quiet?: boolean }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('done');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2500);
  }
  return (
    <button type="button" className={quiet ? 'button quiet' : 'button'} onClick={copy} disabled={!text}>
      {state === 'done' ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
      <span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Couldn’t copy. Select it instead' : label}</span>
    </button>
  );
}

export function StartOver() {
  const startOver = useStartOver();
  return <button type="button" className="button quiet" onClick={startOver}><RotateCcw size={20} aria-hidden="true" />Start over</button>;
}

/** Headline numbers for calculators and counters. */
export const Stats = ({ items }: { items: [label: string, value: ReactNode][] }) => (
  <dl className="stats">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
);
