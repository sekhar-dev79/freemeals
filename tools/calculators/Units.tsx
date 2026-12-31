'use client';

import { ArrowLeftRight } from 'lucide-react';
import { useState } from 'react';
import { NumberField, SelectField } from '@/components/tools/fields';
import { UNITS, convertUnit, type UnitKind } from '@/lib/processing/calculators';
import { formatNumber } from '@/lib/processing/math';

const KINDS = Object.fromEntries(Object.entries(UNITS).map(([key, { label }]) => [key, label])) as Record<UnitKind, string>;
const START: Record<UnitKind, [string, string]> = { length: ['Foot', 'Centimetre'], mass: ['Kilogram', 'Pound'], temperature: ['Celsius', 'Fahrenheit'], area: ['Acre', 'Square foot'], volume: ['Litre', 'US gallon'], speed: ['Kilometres per hour', 'Metres per second'], time: ['Hour', 'Second'], data: ['Megabyte', 'Kilobyte'], pressure: ['Atmosphere', 'Kilopascal'], energy: ['Kilocalorie', 'Kilojoule'] };

export default function Units() {
  const [kind, setKind] = useState<UnitKind>('length');
  const [value, setValue] = useState('1');
  const [[from, to], setPair] = useState(START.length);
  const names = Object.keys(UNITS[kind].units);
  const options = Object.fromEntries(names.map((name) => [name, name]));
  const ready = value !== '' && Number.isFinite(Number(value));
  return (
    <>
      <SelectField label="What are you converting?" value={kind} onChange={(next) => { setKind(next); setPair(START[next]); }} options={KINDS} />
      <div className="controls">
        <NumberField label="Amount" value={value} onChange={setValue} />
        <SelectField label="From" value={from} onChange={(next) => setPair([next, to])} options={options} />
        <SelectField label="To" value={to} onChange={(next) => setPair([from, next])} options={options} />
      </div>
      <div><button type="button" className="button quiet" onClick={() => setPair([to, from])}><ArrowLeftRight size={20} aria-hidden="true" />Swap units</button></div>
      <p className="answer" role="status">{ready && <><strong>{formatNumber(convertUnit(kind, Number(value), from, to))}</strong> {to.toLowerCase().replace('us ', 'US ').replace('uk ', 'UK ')}</>}</p>
      {ready && (
        <div className="table-scroll" tabIndex={0} role="region" aria-label="The same amount in every unit">
          <table><thead><tr><th scope="col">Unit</th><th scope="col">Amount</th></tr></thead><tbody>{names.filter((name) => name !== from).map((name) => <tr key={name}><th scope="row">{name}</th><td>{formatNumber(convertUnit(kind, Number(value), from, name))}</td></tr>)}</tbody></table>
        </div>
      )}
    </>
  );
}
