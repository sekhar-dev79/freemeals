'use client';

import { useState } from 'react';
import { Choices, TextField } from '@/components/tools/fields';
import { FileDropzone, PDF_FILE } from '@/components/tools/FileDropzone';
import { usePdf } from '@/components/tools/PdfPages';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { parsePageRanges } from '@/lib/processing/page-ranges';
import { friendlyMessage } from '@/lib/processing/errors';
import { pdfWorker } from '@/lib/processing/workers';

const MODES = { one: 'One PDF with these pages', parts: 'A PDF for each part', pages: 'Every page as its own file' };

export default function Split() {
  const [file, setFile] = useState<File>();
  const opened = usePdf(file);
  const [ranges, setRanges] = useState('');
  const [mode, setMode] = useState<keyof typeof MODES>('one');
  const [rangeError, setRangeError] = useState('');
  const task = useTask<OutputFile[]>();
  const count = opened?.pdf?.numPages;

  function split() {
    if (!file || !count) return;
    let parts: number[][];
    try {
      parts = mode === 'pages' ? Array.from({ length: count }, (_, i) => [i]) : parsePageRanges(ranges, count);
    } catch (error) {
      return setRangeError(friendlyMessage(error));
    }
    const groups = mode === 'one' ? [parts.flat()] : parts;
    void task.run(async (options) => {
      const outputs = await pdfWorker('split', { file, groups }, options);
      return outputs.map((bytes, i) => {
        const pages = groups[i]!;
        const label = mode === 'one' ? 'pages' : pages.length === 1 ? `page-${pages[0]! + 1}` : `pages-${pages[0]! + 1}-${pages.at(-1)! + 1}`;
        return { name: `${baseName(file.name)}-${label}.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) };
      });
    });
  }
  const edit = <T,>(set: (value: T) => void) => (value: T) => { task.clear(); setRangeError(''); set(value); };

  if (!file) return <FileDropzone kind={PDF_FILE} maxMb={100} onFiles={([first]) => setFile(first)} />;
  return (
    <>
      <p><strong>{file.name}</strong>{count && `, ${count} ${count === 1 ? 'page' : 'pages'}`}</p>
      <TaskStatus running={!opened} error={opened?.error} />
      {count && (
        <>
          <Choices label="What do you want?" value={mode} onChange={edit(setMode)} options={MODES} />
          {mode !== 'pages' && <TextField label="Pages" value={ranges} onChange={edit(setRanges)} error={rangeError || undefined} placeholder={count > 3 ? '1-3, 5' : '1'} hint={`Pages 1 to ${count}. Use a dash for a range and commas between parts.`} />}
          {!task.result && <div><button type="button" className="button" onClick={split} disabled={task.running}>Split PDF</button></div>}
        </>
      )}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={task.result} zipName={`${baseName(file.name)}-split.zip`} />}
    </>
  );
}
