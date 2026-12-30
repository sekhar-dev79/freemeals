'use client';

import { useState } from 'react';
import { CheckField, CopyButton, StartOver, TextArea } from '@/components/tools/fields';
import { removeDuplicateLines } from '@/lib/processing/text';

export default function DuplicateLines() {
  const [text, setText] = useState('');
  const [options, setOptions] = useState({ ignoreCase: true, trim: true, removeEmpty: false, sort: false });
  const result = removeDuplicateLines(text, options);
  const set = (key: keyof typeof options) => (checked: boolean) => setOptions({ ...options, [key]: checked });
  return (
    <>
      <TextArea label="Your list" value={text} onChange={setText} rows={7} />
      <div className="controls">
        <CheckField label="Ignore capitals" checked={options.ignoreCase} onChange={set('ignoreCase')} />
        <CheckField label="Ignore extra spaces" checked={options.trim} onChange={set('trim')} />
        <CheckField label="Remove blank lines" checked={options.removeEmpty} onChange={set('removeEmpty')} />
        <CheckField label="Sort A to Z" checked={options.sort} onChange={set('sort')} />
      </div>
      <TextArea label="Clean list" value={result.text} rows={7} />
      <p role="status">{text && (result.removed === 1 ? '1 line removed.' : `${result.removed} lines removed.`)}</p>
      <div className="button-row"><CopyButton text={result.text} label="Copy list" /><StartOver /></div>
    </>
  );
}
