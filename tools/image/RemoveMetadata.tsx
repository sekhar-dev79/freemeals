'use client';

import { FileDropzone } from '@/components/tools/FileDropzone';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import type { OutputFile } from '@/lib/processing/files';
import { removeMetadata } from '@/lib/processing/metadata';

interface Cleaned extends OutputFile {
  found: string[];
}

export default function RemoveMetadata() {
  const task = useTask<Cleaned[]>();
  const clean = (files: File[]) =>
    task.run(async ({ onProgress }) => {
      const out: Cleaned[] = [];
      for (const [i, file] of files.entries()) {
        const { bytes, found } = removeMetadata(new Uint8Array(await file.arrayBuffer()));
        out.push({ name: file.name.replace(/(\.[^.]+)$/, '-clean$1'), blob: new Blob([bytes], { type: file.type }), found });
        onProgress((i + 1) / files.length);
      }
      return out;
    });
  return (
    <>
      {!task.result && <FileDropzone kind={{ accept: '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp', label: 'picture' }} maxMb={50} multiple onFiles={clean} />}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && (
        <ResultPanel files={task.result} zipName="clean-pictures.zip">
          <ul className="prose">
            {task.result.map(({ name, found }, i) => <li key={i}><strong>{name}</strong>: {found.length ? `removed ${found.join(', ').toLowerCase().replace('gps', 'GPS').replace('xmp', 'XMP').replace('iptc', 'IPTC')}` : 'no hidden details were found'}</li>)}
          </ul>
        </ResultPanel>
      )}
    </>
  );
}
