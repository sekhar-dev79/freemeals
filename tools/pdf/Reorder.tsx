'use client';

import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useState } from 'react';
import { FileDropzone, PDF_FILE } from '@/components/tools/FileDropzone';
import { move } from '@/components/tools/FileQueue';
import { PageThumbnail, usePdf } from '@/components/tools/PdfPages';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { useTask } from '@/components/tools/useTask';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { pdfWorker } from '@/lib/processing/workers';

export default function Reorder() {
  const [file, setFile] = useState<File>();
  const opened = usePdf(file);
  const [chosen, setChosen] = useState<number[]>();
  const [dragging, setDragging] = useState<number>();
  const [said, setSaid] = useState('');
  const task = useTask<OutputFile>();
  if (!file) return <FileDropzone kind={PDF_FILE} maxMb={100} onFiles={([first]) => setFile(first)} />;

  const pdf = opened?.pdf;
  const all = Array.from({ length: pdf?.numPages ?? 0 }, (_, i) => i);
  const order = chosen ?? all;
  const removed = all.filter((page) => !order.includes(page));
  const change = (next: number[], message: string) => {
    task.clear();
    setChosen(next);
    setSaid(message);
  };
  const shift = (at: number, to: number) => change(move(order, at, to), `Page ${order[at]! + 1} is now in place ${to + 1}`);
  const save = () =>
    task.run(async (options) => {
      const bytes = await pdfWorker('arrange', { file, order }, options);
      return { name: `${baseName(file.name)}-reordered.pdf`, blob: new Blob([bytes], { type: 'application/pdf' }) };
    });
  return (
    <>
      <TaskStatus running={!opened} error={opened?.error} />
      {pdf && (
        <>
          <div className="button-row">
            {!task.result && <button type="button" className="button" onClick={save} disabled={task.running || !order.length || !chosen}>Save PDF</button>}
            <button type="button" className="button quiet" onClick={() => change([...order].reverse(), 'Order reversed')} disabled={order.length < 2}>Reverse order</button>
          </div>
          <TaskStatus {...task} onCancel={task.clear} />
          {task.result && <ResultPanel files={[task.result]} />}
          <p className="visually-hidden" role="status">{said}</p>
          <ol className="page-grid">
            {order.map((page, at) => (
              <li
                key={page} draggable data-dragging={dragging === page}
                onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; setDragging(page); }}
                onDragEnd={() => setDragging(undefined)}
                onDragOver={(event) => { if (dragging !== undefined) event.preventDefault(); }}
                onDrop={(event) => { event.preventDefault(); if (dragging !== undefined) shift(order.indexOf(dragging), at); }}
              >
                <PageThumbnail pdf={pdf} index={page} />
                <span>Page {page + 1}</span>
                <span className="button-row">
                  <button type="button" className="icon-button" disabled={at === 0} onClick={() => shift(at, at - 1)} aria-label={`Move page ${page + 1} earlier`}><ArrowLeft /></button>
                  <button type="button" className="icon-button" onClick={() => change(order.filter((other) => other !== page), `Page ${page + 1} removed`)} aria-label={`Remove page ${page + 1}`}><X /></button>
                  <button type="button" className="icon-button" disabled={at === order.length - 1} onClick={() => shift(at, at + 1)} aria-label={`Move page ${page + 1} later`}><ArrowRight /></button>
                </span>
              </li>
            ))}
          </ol>
          {removed.length > 0 && (
            <div className="stack">
              <p>Removed pages:</p>
              <div className="button-row">{removed.map((page) => <button key={page} type="button" className="button quiet" onClick={() => change([...order, page], `Page ${page + 1} put back at the end`)}>Put back page {page + 1}</button>)}</div>
            </div>
          )}
        </>
      )}
    </>
  );
}
