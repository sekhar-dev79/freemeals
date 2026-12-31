'use client';

import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { formatBytes } from '@/lib/processing/files';

export function move<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** An ordered list of files. Leave out `ordered` when the order doesn't matter. */
export function FileQueue({ files, onChange, ordered = false }: { files: File[]; onChange: (files: File[]) => void; ordered?: boolean }) {
  return (
    <ol className="file-queue">
      {files.map((file, i) => (
        <li key={`${file.name}-${file.size}-${file.lastModified}-${i}`}>
          <span className="file-name">{file.name} <span className="muted">{formatBytes(file.size)}</span></span>
          {ordered && <button type="button" className="icon-button" disabled={i === 0} onClick={() => onChange(move(files, i, i - 1))} aria-label={`Move ${file.name} up`}><ArrowUp /></button>}
          {ordered && <button type="button" className="icon-button" disabled={i === files.length - 1} onClick={() => onChange(move(files, i, i + 1))} aria-label={`Move ${file.name} down`}><ArrowDown /></button>}
          <button type="button" className="icon-button" onClick={() => onChange(files.filter((_, at) => at !== i))} aria-label={`Remove ${file.name}`}><X /></button>
        </li>
      ))}
    </ol>
  );
}
