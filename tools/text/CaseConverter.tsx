'use client';

import { useState } from 'react';
import { Choices, CopyButton, StartOver, TextArea } from '@/components/tools/fields';
import { CASES, type CaseName } from '@/lib/processing/text';

const OPTIONS = Object.fromEntries(Object.entries(CASES).map(([key, { label }]) => [key, label])) as Record<CaseName, string>;

export default function CaseConverter() {
  const [text, setText] = useState('');
  const [style, setStyle] = useState<CaseName>('sentence');
  const result = CASES[style].convert(text);
  return (
    <>
      <TextArea label="Your text" value={text} onChange={setText} rows={6} />
      <Choices label="Change it to" value={style} onChange={setStyle} options={OPTIONS} />
      <TextArea label="Result" value={result} rows={6} />
      <div className="button-row"><CopyButton text={result} label="Copy result" /><StartOver /></div>
    </>
  );
}
