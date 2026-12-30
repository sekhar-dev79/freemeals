'use client';

import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CheckField, Choices, CopyButton, StartOver, TextArea } from '@/components/tools/fields';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { csvToJson, jsonToCsv } from '@/lib/processing/csv';
import { friendlyMessage } from '@/lib/processing/errors';
import { baseName, saveFile } from '@/lib/processing/files';

/** Enough to check by eye. The download always has everything. */
const SHOWN = 200_000;

export default function CsvJson() {
  const [way, setWay] = useState<'csv' | 'json'>('csv');
  const [text, setText] = useState('');
  const [name, setName] = useState('data');
  const [convert, setConvert] = useState(true);
  const { result, error } = useMemo(() => {
    if (!text.trim()) return { result: '' };
    try {
      return { result: way === 'csv' ? csvToJson(text, { convert }) : jsonToCsv(text) };
    } catch (problem) {
      return { result: '', error: friendlyMessage(problem) };
    }
  }, [text, way, convert]);
  const target = way === 'csv' ? 'json' : 'csv';
  // The first character tells Excel the file is UTF-8, so Indian scripts open correctly.
  const save = () => saveFile({ name: `${name}.${target}`, blob: new Blob([target === 'csv' ? '\uFEFF' : '', result], { type: target === 'csv' ? 'text/csv' : 'application/json' }) });
  return (
    <>
      <Choices label="Convert" value={way} onChange={(next) => { setWay(next); setText(''); }} options={{ csv: 'CSV to JSON', json: 'JSON to CSV' }} />
      <FileDropzone key={way} kind={way === 'csv' ? { accept: '.csv,.tsv,.txt,text/csv', label: 'CSV' } : { accept: '.json,application/json', label: 'JSON' }} maxMb={20} compact onFiles={async ([file]) => { setName(baseName(file!.name)); setText(await file!.text()); }} />
      <TextArea label={way === 'csv' ? 'CSV, with headings in the first row' : 'JSON'} value={text} onChange={setText} rows={7} mono error={error} />
      {way === 'csv' && <CheckField label="Turn numbers and true or false into real values" checked={convert} onChange={setConvert} />}
      <TextArea label="Result" value={result.slice(0, SHOWN)} rows={8} mono />
      {result.length > SHOWN && <p className="hint">Only the start is shown here. The download has all of it.</p>}
      <div className="button-row"><button type="button" className="button" onClick={save} disabled={!result}><Download size={20} aria-hidden="true" />Download {target.toUpperCase()}</button><CopyButton text={result} label="Copy result" quiet /><StartOver /></div>
    </>
  );
}
