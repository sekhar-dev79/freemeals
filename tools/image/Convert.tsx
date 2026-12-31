'use client';

import { useState } from 'react';
import { Choices, RangeField } from '@/components/tools/fields';
import { FileDropzone, IMAGE_FILE } from '@/components/tools/FileDropzone';
import { FileQueue } from '@/components/tools/FileQueue';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { IMAGE_FORMATS, type ImageFormat } from '@/lib/processing/image';
import { imageWorker } from '@/lib/processing/workers';

export default function Convert() {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<ImageFormat>('jpeg');
  const [quality, setQuality] = useState(85);
  const task = useTask<OutputFile[]>();
  const edit = <T,>(set: (value: T) => void) => (value: T) => { task.clear(); set(value); };
  const convert = () =>
    task.run(async ({ signal, onProgress }) => {
      const out: OutputFile[] = [];
      for (const [i, file] of files.entries()) {
        const { blob } = await imageWorker('process', { file, format, quality }, { signal });
        out.push({ name: `${baseName(file.name)}.${IMAGE_FORMATS[format].extension}`, blob });
        onProgress((i + 1) / files.length);
      }
      return out;
    });
  return (
    <>
      <FileDropzone kind={IMAGE_FILE} maxMb={50} multiple compact={files.length > 0} onFiles={(added) => edit(setFiles)([...files, ...added])} />
      {files.length > 0 && (
        <>
          <FileQueue files={files} onChange={edit(setFiles)} />
          <div className="controls">
            <Choices label="Convert to" value={format} onChange={edit(setFormat)} options={{ jpeg: 'JPG', png: 'PNG', webp: 'WebP', avif: 'AVIF' }} />
            {IMAGE_FORMATS[format].lossy && <RangeField label="Quality" value={quality} onChange={edit(setQuality)} min={30} max={100} step={5} unit="%" />}
          </div>
          {!task.result && <div><button type="button" className="button" onClick={convert} disabled={task.running}>Convert {files.length === 1 ? 'picture' : `${files.length} pictures`}</button></div>}
        </>
      )}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={task.result} zipName="converted-pictures.zip" />}
    </>
  );
}
