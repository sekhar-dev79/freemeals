'use client';

import { useMemo, useState } from 'react';
import { CheckField, SelectField } from '@/components/tools/fields';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { cleanCsv, readCsv, writeCsv, type Table } from '@/lib/processing/csv';
import { friendlyMessage } from '@/lib/processing/errors';
import { baseName } from '@/lib/processing/files';

const LABELS = { trim: 'Tidy extra spaces', emptyRows: 'Remove empty rows', emptyColumns: 'Remove empty columns', duplicates: 'Remove repeated rows', tidyHeadings: 'Make headings simple, like first_name' };

export default function CsvClean() {
  const [data, setData] = useState<{ name: string; rows: Table }>();
  const [error, setError] = useState('');
  const [options, setOptions] = useState({ trim: true, emptyRows: true, emptyColumns: true, duplicates: true, tidyHeadings: false });
  const [delimiter, setDelimiter] = useState<',' | ';' | 'tab'>(',');
  const cleaned = useMemo(() => data && cleanCsv(data.rows, options), [data, options]);
  const file = useMemo(() => {
    if (!data || !cleaned) return undefined;
    const text = writeCsv(cleaned.rows, delimiter === 'tab' ? '\t' : delimiter);
    return { name: `${baseName(data.name)}-clean.${delimiter === 'tab' ? 'tsv' : 'csv'}`, blob: new Blob(['\uFEFF', text], { type: 'text/csv' }) };
  }, [data, cleaned, delimiter]);
  async function open([chosen]: File[]) {
    try {
      setData({ name: chosen!.name, rows: readCsv(await chosen!.text()).rows });
      setError('');
    } catch (problem) {
      setData(undefined);
      setError(friendlyMessage(problem));
    }
  }
  if (!data || !cleaned || !file)
    return <><FileDropzone kind={{ accept: '.csv,.tsv,.txt,text/csv', label: 'CSV' }} maxMb={20} onFiles={open} /><div role="alert">{error && <p className="alert">{error}</p>}</div></>;
  const [head = [], ...body] = cleaned.rows;
  return (
    <>
      <p><strong>{data.name}</strong>, {(data.rows.length - 1).toLocaleString('en-IN')} rows</p>
      <div className="controls">{(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((key) => <CheckField key={key} label={LABELS[key]} checked={options[key]} onChange={(on) => setOptions({ ...options, [key]: on })} />)}</div>
      <SelectField label="Separate columns with" value={delimiter} onChange={setDelimiter} options={{ ',': 'Commas', ';': 'Semicolons', tab: 'Tabs' }} />
      <ResultPanel files={[file]}><p>{cleaned.notes.length ? `Changes: ${cleaned.notes.join(', ')}.` : 'Nothing needed cleaning.'}</p></ResultPanel>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Preview of the clean data">
        <table>
          <thead><tr>{head.map((cell, i) => <th scope="col" key={i}>{cell || <span className="muted">(no heading)</span>}</th>)}</tr></thead>
          <tbody>{body.slice(0, 20).map((row, r) => <tr key={r}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {body.length > 20 && <p className="hint">Showing the first 20 of {body.length.toLocaleString('en-IN')} rows.</p>}
    </>
  );
}
