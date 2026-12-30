'use client';

import { useState } from 'react';
import { Choices, NumberField, Stats } from '@/components/tools/fields';
import { loan, rupees } from '@/lib/processing/calculators';

const whole = (value: number) => rupees(Math.round(value));

export default function Loan() {
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('');
  const [time, setTime] = useState('');
  const [unit, setUnit] = useState<'years' | 'months'>('years');
  const months = Math.round(Number(time) * (unit === 'years' ? 12 : 1));
  const errors = [
    amount && !(Number(amount) > 0) ? 'Enter an amount above zero.' : undefined,
    rate && !(Number(rate) >= 0 && Number(rate) <= 100) ? 'Enter a rate from 0 to 100.' : undefined,
    time && !(months >= 1 && months <= 600) ? 'Enter a time from 1 month to 50 years.' : undefined,
  ];
  const result = amount && rate && time && !errors.some(Boolean) ? loan(Number(amount), Number(rate), months) : undefined;
  return (
    <>
      <div className="controls">
        <NumberField label="Loan amount" unit="₹" value={amount} onChange={setAmount} min={1} error={errors[0]} />
        <NumberField label="Interest rate" unit="% a year" value={rate} onChange={setRate} min={0} max={100} error={errors[1]} />
        <NumberField label={`Time to repay`} unit={unit} value={time} onChange={setTime} min={1} error={errors[2]} />
        <Choices label="Time in" value={unit} onChange={setUnit} options={{ years: 'Years', months: 'Months' }} />
      </div>
      <div role="status">{result && <Stats items={[['Monthly payment (EMI)', whole(result.emi)], ['Total interest', whole(result.interest)], ['Total to repay', whole(result.total)]]} />}</div>
      {result && (
        <>
          <p className="hint">This is an estimate. Your bank may add fees or round differently, and education loans often charge interest while you study.</p>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Payments for each year">
            <table>
              <thead><tr><th scope="col">Year</th><th scope="col">Loan paid off</th><th scope="col">Interest</th><th scope="col">Still owed</th></tr></thead>
              <tbody>{result.years.map((row) => <tr key={row.year}><th scope="row">{row.year}</th><td>{whole(row.principal)}</td><td>{whole(row.interest)}</td><td>{whole(row.balance)}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
