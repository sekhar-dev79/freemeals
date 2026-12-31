'use client';

import { useState } from 'react';
import { FileDropzone, PDF_FILE } from '@/components/tools/FileDropzone';
import { FileQueue } from '@/components/tools/FileQueue';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import type { OutputFile } from '@/lib/processing/files';
import { pdfWorker } from '@/lib/processing/workers';

export default function Merge() {
  const [files, setFiles] = useState<File[]>([]);
  const task = useTask<OutputFile>();
  const change = (next: File[]) => { task.clear(); setFiles(next); };
  const merge = () =>
    task.run(async (options) => {
      const bytes = await pdfWorker('merge', { files }, options);
      return { name: 'merged.pdf', blob: new Blob([bytes], { type: 'application/pdf' }) };
    });
  return (
    <>
      <FileDropzone kind={PDF_FILE} maxMb={100} multiple compact={files.length > 0} onFiles={(added) => change([...files, ...added])} />
      {files.length > 0 && <FileQueue files={files} onChange={change} ordered />}
      {files.length === 1 && <p className="hint">Add at least one more PDF to join.</p>}
      {files.length > 1 && !task.result && <div><button type="button" className="button" onClick={merge} disabled={task.running}>Merge {files.length} PDFs</button></div>}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={[task.result]} />}
    </>
  );
}
