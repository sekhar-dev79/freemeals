'use client';

import { useState } from 'react';
import { Choices, SelectField } from '@/components/tools/fields';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { FileQueue } from '@/components/tools/FileQueue';
import { AUDIO_FILE, FirstUse } from '@/components/tools/media';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { runMedia } from '@/lib/processing/ffmpeg';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { AUDIO_FORMATS, AUDIO_LABELS, audioArgs, type AudioFormat } from '@/lib/processing/media';

export default function Convert() {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<AudioFormat>('mp3');
  const [bitrate, setBitrate] = useState<'96k' | '128k' | '192k' | '320k'>('192k');
  const task = useTask<OutputFile[]>();
  const edit = <T,>(set: (value: T) => void) => (value: T) => { task.clear(); set(value); };
  const convert = () =>
    task.run(async ({ signal, onProgress }) => {
      const out: OutputFile[] = [];
      for (const [i, file] of files.entries()) {
        const name = `${baseName(file.name)}.${format}`;
        const blob = await runMedia({ file, name: file.name, output: name, type: AUDIO_FORMATS[format].mime, args: (input, output) => audioArgs(input, output, format, { bitrate }) }, { signal, onProgress: (done) => onProgress((i + done) / files.length) });
        out.push({ name, blob });
      }
      return out;
    });
  return (
    <>
      <FileDropzone kind={AUDIO_FILE} maxMb={200} multiple compact={files.length > 0} onFiles={(added) => edit(setFiles)([...files, ...added])} />
      {files.length > 0 && (
        <>
          <FileQueue files={files} onChange={edit(setFiles)} />
          <div className="controls">
            <Choices label="Convert to" value={format} onChange={edit(setFormat)} options={AUDIO_LABELS} />
            {format !== 'wav' && <SelectField label="Quality" value={bitrate} onChange={edit(setBitrate)} options={{ '96k': 'Speech, smallest (96 kbps)', '128k': 'Good (128 kbps)', '192k': 'Very good (192 kbps)', '320k': 'Best (320 kbps)' }} />}
          </div>
          {!task.result && <div><button type="button" className="button" onClick={convert} disabled={task.running}>Convert {files.length === 1 ? 'file' : `${files.length} files`}</button></div>}
        </>
      )}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={task.result} zipName="converted-audio.zip" />}
      <FirstUse />
    </>
  );
}
