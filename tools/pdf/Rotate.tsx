'use client';

import { RotateCcw, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { FileDropzone, PDF_FILE } from '@/components/tools/FileDropzone';
import { PageThumbnail, usePdf } from '@/components/tools/PdfPages';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { pdfWorker } from '@/lib/processing/workers';

export default function Rotate() {
  const [file, setFile] = useState<File>();
  const opened = usePdf(file);
  const [turns, setTurns] = useState<number[]>([]);
  const task = useTask<OutputFile>();
  if (!file) return <FileDropzone kind={PDF_FILE} maxMb={100} onFiles={([first]) => setFile(first)} />;

  const pdf = opened?.pdf;
  const count = pdf?.numPages ?? 0;
  const turn = (by: number, only?: number) => {
    task.clear();
    setTurns(Array.from({ length: count }, (_, i) => (turns[i] ?? 0) + (only === undefined || only === i ? by : 0)));
  };
  const save = () =>
    task.run(async (options) => {
      const bytes = await pdfWorker('rotate', { file, turns }, options);
      return { name: `${baseName(file.name)}-rotated.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) };
    });
  return (
    <>
      <TaskStatus running={!opened} error={opened?.error} />
      {pdf && (
        <>
          <div className="button-row">
            <button type="button" className="button quiet" onClick={() => turn(-90)}><RotateCcw size={20} aria-hidden="true" />Turn all left</button>
            <button type="button" className="button quiet" onClick={() => turn(90)}><RotateCw size={20} aria-hidden="true" />Turn all right</button>
            {!task.result && <button type="button" className="button" onClick={save} disabled={task.running || !turns.some((by) => by % 360)}>Save PDF</button>}
          </div>
          <TaskStatus {...task} onCancel={task.clear} />
          {task.result && <ResultPanel files={[task.result]} />}
          <ol className="page-grid">
            {Array.from({ length: count }, (_, i) => (
              <li key={i}>
                <PageThumbnail pdf={pdf} index={i} turn={turns[i]} />
                <span>Page {i + 1}</span>
                <span className="button-row">
                  <button type="button" className="icon-button" onClick={() => turn(-90, i)} aria-label={`Turn page ${i + 1} left`}><RotateCcw /></button>
                  <button type="button" className="icon-button" onClick={() => turn(90, i)} aria-label={`Turn page ${i + 1} right`}><RotateCw /></button>
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
