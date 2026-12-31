'use client';

import { useEffect, useState } from 'react';
import { CheckField, CopyButton, StartOver, TextArea, TextField } from '@/components/tools/fields';
import { useTask } from '@/components/tools/useTask';
import { regexWorker } from '@/lib/processing/workers';

export default function FindReplace() {
  const [text, setText] = useState('');
  const [options, setOptions] = useState({ find: '', replace: '', regex: false, ignoreCase: true, wholeWord: false });
  const { run, clear, ...task } = useTask<{ text: string; count: number }>();
  const set = <K extends keyof typeof options>(key: K) => (value: (typeof options)[K]) => setOptions({ ...options, [key]: value });

  useEffect(() => {
    if (!options.find) return clear();
    const timer = setTimeout(() => void run(({ signal }) => regexWorker('replace', { text, options }, { signal, timeout: 2000 })), 200);
    return () => clearTimeout(timer);
  }, [text, options, run, clear]);

  const result = options.find ? task.result : { text, count: 0 };
  return (
    <>
      <TextArea label="Your text" value={text} onChange={setText} rows={6} />
      <div className="controls">
        <TextField label={options.regex ? 'Find this pattern' : 'Find'} value={options.find} onChange={set('find')} error={task.error} />
        <TextField label="Replace with" value={options.replace} onChange={set('replace')} hint={options.regex ? 'Use $1 for the first bracketed part, and \\n for a new line.' : 'Leave empty to delete what is found.'} />
      </div>
      <div className="controls">
        <CheckField label="Ignore capitals" checked={options.ignoreCase} onChange={set('ignoreCase')} />
        <CheckField label="Whole words only" checked={options.wholeWord} onChange={set('wholeWord')} />
        <CheckField label="Use pattern matching (regex)" checked={options.regex} onChange={set('regex')} />
      </div>
      <TextArea label="Result" value={result?.text ?? ''} rows={6} />
      <p role="status">{options.find && result && (result.count === 1 ? '1 match replaced.' : `${result.count.toLocaleString('en-IN')} matches replaced.`)}</p>
      <div className="button-row"><CopyButton text={result?.text ?? ''} label="Copy result" /><StartOver /></div>
    </>
  );
}
