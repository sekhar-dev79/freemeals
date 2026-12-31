'use client';

import { useId, useRef, useState } from 'react';
import { Choices } from '@/components/tools/fields';
import { friendlyMessage } from '@/lib/processing/errors';
import { calculate, formatNumber } from '@/lib/processing/math';

const KEYS = ['sin(', 'cos(', 'tan(', 'asin(', 'acos(', 'atan(', 'ln(', 'log(', '√(', '^', '!', 'π', '(', ')', 'e', '%', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '⌫', '+'];
const NAMES: Record<string, string> = { '√(': 'square root', '^': 'to the power of', '!': 'factorial', 'π': 'pi', '÷': 'divide', '×': 'times', '−': 'minus', '+': 'plus', '⌫': 'delete last', '%': 'percent', '.': 'point' };

export default function Scientific() {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [angle, setAngle] = useState<'deg' | 'rad'>('deg');
  const [history, setHistory] = useState<{ sum: string; answer: string }[]>([]);
  const [error, setError] = useState('');

  let live = '';
  try {
    if (text.trim()) live = formatNumber(calculate(text, angle === 'deg'));
  } catch {} // Half-typed sums are fine; pressing = explains any problem.

  function press(key: string) {
    const field = input.current!;
    const [from, to] = [field.selectionStart ?? text.length, field.selectionEnd ?? text.length];
    const start = key === '⌫' && from === to ? Math.max(0, from - 1) : from;
    const added = key === '⌫' ? '' : key;
    setText(text.slice(0, start) + added + text.slice(to));
    setError('');
    requestAnimationFrame(() => field.setSelectionRange(start + added.length, start + added.length));
  }
  function equals() {
    try {
      const answer = formatNumber(calculate(text, angle === 'deg'));
      setHistory([{ sum: text, answer }, ...history].slice(0, 20));
      if (/^-?[\d,.]+$/.test(answer)) setText(answer.replace(/,/g, ''));
      setError('');
    } catch (problem) {
      setError(friendlyMessage(problem));
    }
  }
  return (
    <div className="calculator">
      <div className="stack" style={{ justifyItems: 'stretch' }}>
        <form className="field" onSubmit={(event) => { event.preventDefault(); equals(); }}>
          <label htmlFor={id}>Calculation</label>
          <input id={id} ref={input} className="input calc-input" autoComplete="off" autoCapitalize="off" spellCheck={false} value={text} aria-invalid={Boolean(error)} aria-describedby={`${id}-error`} onChange={(event) => { setText(event.target.value); setError(''); }} placeholder="2 × sin(30) + √16" />
          <p className="calc-answer" role="status">{live && `= ${live}`}</p>
          <p className="error" id={`${id}-error`} role="alert">{error}</p>
        </form>
        <div className="calc-keys">
          {KEYS.map((key) => <button key={key} type="button" className={/^[\d.]$/.test(key) ? 'button quiet digit' : 'button quiet'} aria-label={NAMES[key]} onClick={() => press(key)}>{key.replace('(', key.length > 1 ? '' : '(')}</button>)}
          <button type="button" className="button quiet" onClick={() => { setText(''); setError(''); }}>Clear</button>
          <button type="button" className="button equals" aria-label="equals" onClick={equals}>=</button>
        </div>
      </div>
      <div className="stack" style={{ justifyItems: 'stretch' }}>
        <Choices label="Angles" value={angle} onChange={setAngle} options={{ deg: 'Degrees', rad: 'Radians' }} />
        <h2>History</h2>
        {history.length === 0 && <p className="muted">Your answers appear here. Choose one to use it again.</p>}
        <ol className="calc-history">{history.map(({ sum, answer }, i) => <li key={`${history.length - i}`}><button type="button" className="text-button" onClick={() => setText(sum)}>{sum}</button> = {answer}</li>)}</ol>
      </div>
    </div>
  );
}
