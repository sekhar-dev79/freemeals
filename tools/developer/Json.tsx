'use client';

import { useState } from 'react';
import { CheckField, CopyButton, SelectField, StartOver, TextArea } from '@/components/tools/fields';
import { formatJson } from '@/lib/processing/developer';
import { friendlyMessage } from '@/lib/processing/errors';

const SAMPLE = '{"name":"Asha","marks":[88,92],"passed":true}';

export default function Json() {
  const [text, setText] = useState('');
  const [indent, setIndent] = useState<'2' | '4' | 'tab' | '0'>('2');
  const [sort, setSort] = useState(false);
  let result = '';
  let error = '';
  if (text.trim())
    try {
      result = formatJson(text, { indent: indent === 'tab' ? '\t' : Number(indent), sort });
    } catch (problem) {
      error = friendlyMessage(problem);
    }
  return (
    <>
      <TextArea label="Your JSON" value={text} onChange={setText} rows={8} mono error={error || undefined} placeholder={SAMPLE} />
      <div className="controls">
        <SelectField label="Layout" value={indent} onChange={setIndent} options={{ 2: 'Indent with 2 spaces', 4: 'Indent with 4 spaces', tab: 'Indent with tabs', 0: 'Smallest, on one line' }} />
        <CheckField label="Sort names A to Z" checked={sort} onChange={setSort} />
      </div>
      <TextArea label="Result" value={result} rows={10} mono />
      <p role="status">{result && 'Valid JSON.'}</p>
      <div className="button-row"><CopyButton text={result} label="Copy result" /><StartOver /></div>
    </>
  );
}
