'use client';

import { useState } from 'react';
import { Choices, CopyButton, NumberField, StartOver, TextArea } from '@/components/tools/fields';
import { loremIpsum } from '@/lib/processing/text';

const MAX = { paragraphs: 100, sentences: 500, words: 5000 };

export default function LoremIpsum() {
  const [unit, setUnit] = useState<keyof typeof MAX>('paragraphs');
  const [count, setCount] = useState('3');
  const [text, setText] = useState('');
  const number = Number(count);
  const error = Number.isInteger(number) && number >= 1 && number <= MAX[unit] ? undefined : `Enter a whole number from 1 to ${MAX[unit].toLocaleString('en-IN')}.`;
  return (
    <>
      <div className="controls">
        <Choices label="What do you need?" value={unit} onChange={setUnit} options={{ paragraphs: 'Paragraphs', sentences: 'Sentences', words: 'Words' }} />
        <NumberField label="How many?" value={count} onChange={setCount} min={1} max={MAX[unit]} step={1} error={error} />
      </div>
      <div className="button-row"><button type="button" className="button" disabled={Boolean(error)} onClick={() => setText(loremIpsum(unit, number))}>Create text</button></div>
      {text && <><TextArea label="Filler text" value={text} rows={10} /><div className="button-row"><CopyButton text={text} label="Copy text" /><StartOver /></div></>}
    </>
  );
}
