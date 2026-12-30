'use client';

import { useState } from 'react';
import { Choices, Stats, StartOver } from '@/components/tools/fields';
import { FileDropzone, PDF_FILE } from '@/components/tools/FileDropzone';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { baseName, formatBytes, type OutputFile } from '@/lib/processing/files';
import type { CompressionLevel } from '@/lib/processing/pdf';
import { pdfWorker } from '@/lib/processing/workers';

const LEVELS: Record<CompressionLevel, string> = { light: 'Light, best quality', balanced: 'Balanced', strong: 'Strong, smallest file' };

export default function Compress() {
  const [file, setFile] = useState<File>();
  const [level, setLevel] = useState<CompressionLevel>('balanced');
  const task = useTask<OutputFile>();
  if (!file) return <FileDropzone kind={PDF_FILE} maxMb={100} onFiles={([first]) => setFile(first)} />;
  const compress = () =>
    task.run(async (options) => {
      const { bytes } = await pdfWorker('compress', { file, level }, options);
      return { name: `${baseName(file.name)}-smaller.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) };
    });
  const after = task.result?.blob.size ?? 0;
  const helped = after < file.size * 0.98;
  return (
    <>
      <p><strong>{file.name}</strong>, {formatBytes(file.size)}</p>
      <Choices label="How much should it shrink?" value={level} onChange={(next) => { task.clear(); setLevel(next); }} options={LEVELS} />
      {!task.result && <div><button type="button" className="button" onClick={compress} disabled={task.running}>Compress PDF</button></div>}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && helped && (
        <ResultPanel files={[task.result]}>
          <Stats items={[['Before', formatBytes(file.size)], ['After', formatBytes(after)], ['Saved', `${Math.round((1 - after / file.size) * 100)}%`]]} />
        </ResultPanel>
      )}
      {task.result && !helped && (
        <div className="notice" role="status">
          <h2>This PDF is already small</h2>
          <p>{level === 'strong' ? 'It is probably mostly text, so there is nothing left to shrink.' : 'It may be mostly text. If it has photos or scans, try Strong.'} Keep using your original file.</p>
          <StartOver />
        </div>
      )}
    </>
  );
}
