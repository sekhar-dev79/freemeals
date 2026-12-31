'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckField, StartOver, TextArea, TextField } from '@/components/tools/fields';
import { useTask } from '@/components/tools/useTask';
import type { PatternMatch } from '@/lib/processing/text';
import { regexWorker } from '@/lib/processing/workers';

const FLAGS = { g: 'Find every match', i: 'Ignore capitals', m: '^ and $ match each line', s: '. also matches new lines', u: 'Full Unicode' };

export default function Regex() {
  const [source, setSource] = useState('');
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState('');
  const { run, clear, ...task } = useTask<{ text: string; matches: PatternMatch[] }>();
  useEffect(() => {
    if (!source) return clear();
    const timer = setTimeout(() => void run(async ({ signal }) => ({ text, matches: await regexWorker('match', { text, source, flags }, { signal, timeout: 2000 }) })), 150);
    return () => clearTimeout(timer);
  }, [source, flags, text, run, clear]);
  const result = task.result?.text === text ? task.result : undefined;
  const marked = useMemo(() => {
    if (!result) return null;
    let at = 0;
    const parts = result.matches.filter((match) => match.text).slice(0, 300).flatMap((match, i) => {
      const before = result.text.slice(at, match.index);
      at = match.index + match.text.length;
      return [before, <mark key={i}>{match.text}</mark>];
    });
    return [...parts, result.text.slice(at)];
  }, [result]);
  return (
    <>
      <TextField label="Pattern" value={source} onChange={setSource} error={task.error} placeholder="\b[A-Z]\w+" hint="Without slashes around it." />
      <div className="controls">{Object.entries(FLAGS).map(([flag, label]) => <CheckField key={flag} label={<><code>{flag}</code> {label}</>} checked={flags.includes(flag)} onChange={(on) => setFlags(on ? flags + flag : flags.replace(flag, ''))} />)}</div>
      <TextArea label="Text to test" value={text} onChange={setText} rows={6} />
      <p role="status">{result && (result.matches.length === 1 ? '1 match' : result.matches.length === 1000 ? 'The first 1,000 matches' : `${result.matches.length} matches`)}</p>
      {result && result.matches.length > 0 && (
        <>
          <div className="marked" aria-label="Your text with matches highlighted" role="region" tabIndex={0}>{marked}</div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Matches">
            <table><thead><tr><th scope="col">Position</th><th scope="col">Match</th><th scope="col">Groups</th></tr></thead>
              <tbody>{result.matches.slice(0, 100).map((match, i) => <tr key={i}><td>{match.index}</td><td><code>{match.text || '(empty)'}</code></td><td>{match.groups.map((group, g) => <div key={g}>{g + 1}: <code>{group ?? 'nothing'}</code></div>)}</td></tr>)}</tbody></table>
          </div>
          {result.matches.length > 100 && <p className="hint">The table shows the first 100.</p>}
        </>
      )}
      <div><StartOver /></div>
    </>
  );
}
