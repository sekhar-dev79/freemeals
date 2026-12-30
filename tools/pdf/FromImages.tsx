'use client';

import { useState } from 'react';
import { Choices, SelectField } from '@/components/tools/fields';
import { FileDropzone, IMAGE_FILE } from '@/components/tools/FileDropzone';
import { FileQueue } from '@/components/tools/FileQueue';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import type { OutputFile } from '@/lib/processing/files';
import { pdfWorker } from '@/lib/processing/workers';

export default function FromImages() {
  const [files, setFiles] = useState<File[]>([]);
  const [fit, setFit] = useState<'a4' | 'image'>('a4');
  const [margin, setMargin] = useState<'0' | '18' | '36'>('18');
  const task = useTask<OutputFile>();
  const edit = <T,>(set: (value: T) => void) => (value: T) => { task.clear(); set(value); };
  const create = () =>
    task.run(async (options) => {
      const bytes = await pdfWorker('fromImages', { files, fit, margin: Number(margin) }, options);
      return { name: 'pictures.pdf', blob: new Blob([bytes], { type: 'application/pdf' }) };
    });
  return (
    <>
      <FileDropzone kind={IMAGE_FILE} maxMb={50} multiple compact={files.length > 0} onFiles={(added) => edit(setFiles)([...files, ...added])} />
      {files.length > 0 && (
        <>
          <FileQueue files={files} onChange={edit(setFiles)} ordered />
          <div className="controls">
            <Choices label="Page size" value={fit} onChange={edit(setFit)} options={{ a4: 'A4', image: 'Same as each picture' }} />
            <SelectField label="Border" value={margin} onChange={edit(setMargin)} options={{ 0: 'None', 18: 'Narrow', 36: 'Wide' }} />
          </div>
          {!task.result && <div><button type="button" className="button" onClick={create} disabled={task.running}>Create PDF</button></div>}
        </>
      )}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={[task.result]} />}
    </>
  );
}
