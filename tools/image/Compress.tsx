'use client';

import { useEffect, useState } from 'react';
import { Choices, NumberField, RangeField, SelectField, Stats } from '@/components/tools/fields';
import { FileDropzone, IMAGE_FILE } from '@/components/tools/FileDropzone';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { CANT_OPEN, useImage } from '@/components/tools/useImage';
import { useTask } from '@/components/tools/useTask';
import { baseName, formatBytes } from '@/lib/processing/files';
import { IMAGE_FORMATS, type ImageResult } from '@/lib/processing/image';
import { imageWorker } from '@/lib/processing/workers';

type Format = 'jpeg' | 'webp' | 'avif';

export default function Compress() {
  const [file, setFile] = useState<File>();
  const { image, failed } = useImage(file);
  const [mode, setMode] = useState<'quality' | 'size'>('quality');
  const [quality, setQuality] = useState(70);
  const [limit, setLimit] = useState('50');
  const [format, setFormat] = useState<Format>('jpeg');
  const { run, clear, ...task } = useTask<ImageResult>();
  const { image: preview } = useImage(task.result?.blob);
  const kb = Number(limit);
  const valid = mode === 'quality' || kb >= 1;

  // Re-runs shortly after the last change, so moving the slider doesn't queue up work.
  useEffect(() => {
    if (!file || !valid) return;
    const timer = setTimeout(
      () => void run((options) => imageWorker('process', { file, format, quality, targetBytes: mode === 'size' ? kb * 1000 : undefined }, options)),
      250,
    );
    return () => clearTimeout(timer);
  }, [file, format, quality, mode, kb, valid, run]);

  if (!file) return <FileDropzone kind={IMAGE_FILE} maxMb={50} onFiles={([first]) => setFile(first)} />;
  if (failed) return <><p className="alert" role="alert">{CANT_OPEN}</p><FileDropzone kind={IMAGE_FILE} maxMb={50} onFiles={([first]) => setFile(first)} /></>;
  const { result } = task;
  return (
    <>
      <div className="controls">
        <Choices label="How do you want to shrink it?" value={mode} onChange={setMode} options={{ quality: 'Choose the quality', size: 'Fit a size limit' }} />
        {mode === 'quality'
          ? <RangeField label="Quality" value={quality} onChange={setQuality} min={10} max={95} step={5} unit="%" />
          : <NumberField label="Largest size" unit="KB" value={limit} onChange={setLimit} min={1} error={valid ? undefined : 'Enter a size of 1 KB or more.'} hint="The number on the form you are filling in." />}
        <SelectField label="Save as" value={format} onChange={setFormat} options={{ jpeg: 'JPG, works everywhere', webp: 'WebP, smaller', avif: 'AVIF, smallest and slowest' }} />
      </div>
      <TaskStatus {...task} onCancel={clear} />
      {result && image && (
        <ResultPanel files={[{ name: `${baseName(file.name)}-smaller.${IMAGE_FORMATS[format].extension}`, blob: result.blob }]}>
          <Stats items={[
            ['Before', formatBytes(file.size)], ['After', formatBytes(result.blob.size)],
            result.blob.size < file.size ? ['Saved', `${Math.round((1 - result.blob.size / file.size) * 100)}%`] : ['Larger by', `${Math.round((result.blob.size / file.size - 1) * 100)}%`],
            ['Width and height', `${result.width} × ${result.height}`],
          ]} />
          {result.blob.size >= file.size && <p>This picture is already well compressed. Lower the quality, or keep your original.</p>}
          {/* eslint-disable-next-line @next/next/no-img-element -- a file on this device */}
          {preview && <img className="preview" src={preview.url} alt="The smaller picture" />}
        </ResultPanel>
      )}
    </>
  );
}
