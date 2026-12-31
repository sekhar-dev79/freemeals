'use client';

import { useDeferredValue, useMemo, useState } from 'react';
import { NumberField, StartOver, Stats, TextArea } from '@/components/tools/fields';
import { countText } from '@/lib/processing/text';

const minutes = (seconds: number) => (seconds < 60 ? `${seconds} sec` : `${Math.floor(seconds / 60)} min ${seconds % 60 ? `${seconds % 60} sec` : ''}`);

export default function Counter() {
  const [text, setText] = useState('');
  const [limit, setLimit] = useState('');
  const settled = useDeferredValue(text);
  const counts = useMemo(() => countText(settled), [settled]);
  const left = Number(limit) - counts.words;
  return (
    <>
      <TextArea label="Your text" value={text} onChange={setText} rows={9} />
      <Stats items={[
        ['Words', counts.words.toLocaleString('en-IN')], ['Characters', counts.characters.toLocaleString('en-IN')], ['Without spaces', counts.charactersNoSpaces.toLocaleString('en-IN')],
        ['Sentences', counts.sentences.toLocaleString('en-IN')], ['Paragraphs', counts.paragraphs.toLocaleString('en-IN')], ['Reading time', minutes(counts.readingSeconds)],
      ]} />
      <div className="controls">
        <NumberField label="Word limit (optional)" value={limit} onChange={setLimit} min={1} step={1} hint={Number(limit) > 0 ? (left >= 0 ? `${left} words left.` : `${-left} words over the limit.`) : undefined} />
      </div>
      <div><StartOver /></div>
    </>
  );
}
