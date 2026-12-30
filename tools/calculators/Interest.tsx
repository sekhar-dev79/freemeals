'use client';

import { useState } from 'react';
import { Choices, NumberField, SelectField, Stats } from '@/components/tools/fields';
import { compoundInterest, rupees, simpleInterest } from '@/lib/processing/calculators';

export default function Interest() {
  const [kind, setKind] = useState<'simple' | 'compound'>('compound');
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [years, setYears] = useState('');
  const [times, setTimes] = useState<'1' | '2' | '4' | '12' | '365'>('4');
  const [p, r, t] = [Number(amount), Number(rate), Number(years)];
  const errors = [amount && !(p > 0) ? 'Enter an amount above zero.' : undefined, rate && !(r >= 0 && r <= 100) ? 'Enter a rate from 0 to 100.' : undefined, years && !(t > 0 && t <= 100) ? 'Enter a time up to 100 years.' : undefined];
  const ready = amount && rate && years && !errors.some(Boolean);
  const interest = kind === 'simple' ? simpleInterest(p, r, t) : compoundInterest(p, r, t, Number(times));
  return (
    <>
      <Choices label="Type of interest" value={kind} onChange={setKind} options={{ compound: 'Compound', simple: 'Simple' }} />
      <div className="controls">
        <NumberField label="Amount" unit="₹" value={amount} onChange={setAmount} min={1} error={errors[0]} />
        <NumberField label="Interest rate" unit="% a year" value={rate} onChange={setRate} min={0} max={100} error={errors[1]} />
        <NumberField label="Time" unit="years" value={years} onChange={setYears} min={0} max={100} error={errors[2]} />
        {kind === 'compound' && <SelectField label="Interest is added" value={times} onChange={setTimes} options={{ 1: 'Once a year', 2: 'Every 6 months', 4: 'Every 3 months', 12: 'Every month', 365: 'Every day' }} />}
      </div>
      <div role="status">{ready && <Stats items={[['Interest', rupees(interest)], ['Total at the end', rupees(p + interest)], ...(kind === 'compound' ? [['More than simple interest by', rupees(interest - simpleInterest(p, r, t))] as [string, string]] : [])]} />}</div>
    </>
  );
}
