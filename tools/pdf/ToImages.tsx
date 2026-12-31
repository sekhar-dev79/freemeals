'use client';

import { useState } from 'react';
import { Choices, SelectField } from '@/components/tools/fields';
import { FileDropzone, PDF_FILE } from '@/components/tools/FileDropzone';
import { usePdf } from '@/components/tools/PdfPages';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { canvasToBlob, renderPage } from '@/lib/processing/pdf-render';

export default function ToImages() {
  const [file, setFile] = useState<File>();
  const opened = usePdf(file);
  const [format, setFormat] = useState<'jpg' | 'png'>('jpg');
  const [dpi, setDpi] = useState<'96' | '150' | '300'>('150');
  const task = useTask<OutputFile[]>();
  const pdf = opened?.pdf;
  const edit = <T,>(set: (value: T) => void) => (value: T) => { task.clear(); set(value); };

  if (!file) return <FileDropzone kind={PDF_FILE} maxMb={100} onFiles={([first]) => setFile(first)} />;
  const convert = () =>
    pdf && task.run(async ({ signal, onProgress }) => {
      const files: OutputFile[] = [];
      const digits = String(pdf.numPages).length;
      for (let i = 0; i < pdf.numPages; i++) {
        signal.throwIfAborted();
        const canvas = await renderPage(pdf, i, Number(dpi) / 72);
        const blob = await canvasToBlob(canvas, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.92);
        canvas.width = 0; // Frees the memory at once on phones.
        files.push({ name: `${baseName(file.name)}-${String(i + 1).padStart(digits, '0')}.${format}`, blob });
        onProgress((i + 1) / pdf.numPages);
      }
      return files;
    });
  return (
    <>
      <p><strong>{file.name}</strong>{pdf && `, ${pdf.numPages} ${pdf.numPages === 1 ? 'page' : 'pages'}`}</p>
      <TaskStatus running={!opened} error={opened?.error} />
      {pdf && (
        <>
          <div className="controls">
            <Choices label="Format" value={format} onChange={edit(setFormat)} options={{ jpg: 'JPG', png: 'PNG' }} />
            <SelectField label="Sharpness" value={dpi} onChange={edit(setDpi)} options={{ 96: 'Screen (96 dpi)', 150: 'Good (150 dpi)', 300: 'Print (300 dpi)' }} />
          </div>
          {!task.result && <div><button type="button" className="button" onClick={convert} disabled={task.running}>Convert to pictures</button></div>}
        </>
      )}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={task.result} zipName={`${baseName(file.name)}-pictures.zip`} />}
    </>
  );
}
