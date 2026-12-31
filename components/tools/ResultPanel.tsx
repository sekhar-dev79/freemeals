'use client';

import { ArrowRight, Download, RotateCcw } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { formatBytes, saveFile, zipFiles, type OutputFile } from '@/lib/processing/files';
import { handOver, nextSteps } from '@/lib/tools/chain';
import { useStartOver } from './ToolFrame';

/** The finished files, with download and "Start over". Screen readers hear when it appears. */
export function ResultPanel({ files, zipName, children }: { files: OutputFile[]; zipName?: string; children?: ReactNode }) {
  const startOver = useStartOver();
  const router = useRouter();
  const steps = nextSteps(files, usePathname());
  const [zipping, setZipping] = useState(false);
  const only = files.length === 1 ? files[0] : undefined;
  async function saveAll() {
    setZipping(true);
    saveFile(await zipFiles(files, zipName ?? 'files.zip'));
    setZipping(false);
  }
  return (
    <section className="result" aria-label="Result">
      <p className="live" role="status">{only ? 'Your file is ready' : `Your ${files.length} files are ready`}</p>
      {children}
      {!only && (
        <ul className="result-files">
          {files.map((file, i) => (
            <li key={i}><span>{file.name} <span className="muted">{formatBytes(file.blob.size)}</span></span><button type="button" className="text-button" onClick={() => saveFile(file)}>Download<span className="visually-hidden"> {file.name}</span></button></li>
          ))}
        </ul>
      )}
      <div className="button-row">
        {only
          ? <button type="button" className="button" onClick={() => saveFile(only)}><Download size={20} aria-hidden="true" />Download {only.name.length < 28 ? only.name : 'file'} ({formatBytes(only.blob.size)})</button>
          : <button type="button" className="button" onClick={saveAll} disabled={zipping}><Download size={20} aria-hidden="true" />{zipping ? 'Preparing…' : 'Download all as ZIP'}</button>}
        <button type="button" className="button quiet" onClick={startOver}><RotateCcw size={20} aria-hidden="true" />Start over</button>
      </div>
      {steps.length > 0 && (
        <div className="next-steps" role="group" aria-label="Carry on with this file">
          <span>Carry on with {only ? 'this file' : 'these files'}:</span>
          {steps.map(({ href, label }) => <button key={href} type="button" className="chip" onClick={() => { handOver(files); router.push(href); }}>{label}<ArrowRight size={16} aria-hidden="true" /></button>)}
        </div>
      )}
    </section>
  );
}
