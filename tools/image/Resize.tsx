'use client';

import { useState } from 'react';
import { CheckField, NumberField, SelectField } from '@/components/tools/fields';
import { FileDropzone, IMAGE_FILE } from '@/components/tools/FileDropzone';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { CANT_OPEN, sameFormat, useImage } from '@/components/tools/useImage';
import { useTask } from '@/components/tools/useTask';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { IMAGE_FORMATS, type ImageFormat } from '@/lib/processing/image';
import { imageWorker } from '@/lib/processing/workers';

const problem = (value: string) => (/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 16000 ? undefined : 'Enter a whole number from 1 to 16000.');

export default function Resize() {
  const [file, setFile] = useState<File>();
  const { image, failed } = useImage(file);
  const [size, setSize] = useState<{ width: string; height: string }>();
  const [locked, setLocked] = useState(true);
  const [format, setFormat] = useState<ImageFormat>();
  const task = useTask<OutputFile>();
  if (!file || failed)
    return <>{failed && <p className="alert" role="alert">{CANT_OPEN}</p>}<FileDropzone kind={IMAGE_FILE} maxMb={50} onFiles={([first]) => setFile(first)} /></>;
  if (!image) return <TaskStatus running />;

  const current = size ?? { width: String(image.width), height: String(image.height) };
  const target = format ?? sameFormat(file);
  const errors = [problem(current.width), problem(current.height)];
  function edit(side: 'width' | 'height', value: string, keep = locked) {
    task.clear();
    const other = side === 'width' ? 'height' : 'width';
    const follows = keep && Number(value) > 0 ? String(Math.max(1, Math.round((Number(value) * image![other]) / image![side]))) : current[other];
    setSize({ ...current, [side]: value, [other]: follows });
  }
  const resize = () =>
    task.run(async (options) => {
      const [width, height] = [Number(current.width), Number(current.height)];
      const { blob } = await imageWorker('process', { file, format: target, quality: 90, width, height }, options);
      return { name: `${baseName(file.name)}-${width}x${height}.${IMAGE_FORMATS[target].extension}`, blob };
    });
  return (
    <>
      <p><strong>{file.name}</strong>, now {image.width} × {image.height} pixels</p>
      <div className="controls">
        <NumberField label="Width" unit="pixels" value={current.width} onChange={(value) => edit('width', value)} min={1} step={1} error={errors[0]} />
        <NumberField label="Height" unit="pixels" value={current.height} onChange={(value) => edit('height', value)} min={1} step={1} error={errors[1]} />
        <SelectField label="Save as" value={target} onChange={(next) => { task.clear(); setFormat(next); }} options={{ jpeg: 'JPG', png: 'PNG', webp: 'WebP', avif: 'AVIF' }} />
      </div>
      <CheckField label="Keep proportions" checked={locked} onChange={(next) => { setLocked(next); if (next) edit('width', current.width, true); }} />
      <div className="button-row">{[25, 50, 75].map((percent) => <button key={percent} type="button" className="button quiet" onClick={() => edit('width', String(Math.max(1, Math.round((image.width * percent) / 100))), true)}>{percent}%</button>)}</div>
      {!task.result && <div><button type="button" className="button" onClick={resize} disabled={task.running || errors.some(Boolean)}>Resize</button></div>}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={[task.result]} />}
    </>
  );
}
