'use client';

import { FilePlus2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { formatBytes } from '@/lib/processing/files';
import { collect } from '@/lib/tools/chain';

export interface FileKind {
  /** For the file picker, for example ".pdf,application/pdf". */
  accept: string;
  /** For people, for example "PDF". */
  label: string;
}
export const PDF_FILE: FileKind = { accept: '.pdf,application/pdf', label: 'PDF' };
export const IMAGE_FILE: FileKind = { accept: 'image/*,.avif,.heic', label: 'picture' };

const matches = (file: File, accept: string) =>
  accept.split(',').some((rule) => (rule.startsWith('.') ? file.name.toLowerCase().endsWith(rule) : rule.endsWith('/*') ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule));

/** Takes files by picking, dropping, or tabbing to it and pressing Enter. */
export function FileDropzone({ kind, maxMb, multiple = false, compact = false, onFiles }: { kind: FileKind; maxMb: number; multiple?: boolean; compact?: boolean; onFiles: (files: File[]) => void }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');
  const article = /^[aeiou]/i.test(kind.label) ? 'an' : 'a';

  function take(list: Iterable<File> | null) {
    const files = [...(list ?? [])];
    if (!files.length) return;
    const wrong = files.filter((file) => !matches(file, kind.accept));
    const large = files.filter((file) => file.size > maxMb * 1e6);
    const good = files.filter((file) => !wrong.includes(file) && !large.includes(file) && file.size > 0);
    setError(
      wrong[0] ? `“${wrong[0].name}” isn’t ${article} ${kind.label} file this tool can use.`
      : large[0] ? `“${large[0].name}” is ${formatBytes(large[0].size)}. The limit is ${maxMb} MB.`
      : !good.length ? 'That file is empty.'
      : '',
    );
    if (good.length) onFiles(multiple ? good : good.slice(0, 1));
  }
  useEffect(() => {
    // On a slow connection a file can be chosen before this code has loaded. Pick it up now.
    if (input.current?.files?.length) return take(input.current.files);
    const handed = collect();
    if (handed) take(handed);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the page starts
  }, []);
  // Ctrl+V works too, except while typing in a box.
  const latest = useRef(take);
  useEffect(() => { latest.current = take; });
  useEffect(() => {
    const paste = (event: ClipboardEvent) => {
      if (!event.clipboardData?.files.length || (event.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(event.target.tagName) && event.target.getAttribute('type') !== 'file')) return;
      event.preventDefault();
      latest.current(event.clipboardData.files);
    };
    document.addEventListener('paste', paste);
    return () => document.removeEventListener('paste', paste);
  }, []);
  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    take(event.dataTransfer.files);
  }
  return (
    <div className="field">
      <label className="dropzone" data-over={over} data-compact={compact} htmlFor={id} onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <input ref={input} id={id} type="file" className="visually-hidden" accept={kind.accept} multiple={multiple} aria-describedby={`${id}-error`} onChange={(event) => { take(event.target.files); event.target.value = ''; }} />
        <FilePlus2 size={compact ? 22 : 34} aria-hidden="true" />
        <span className="dropzone-label">{compact ? `Add more ${kind.label}s` : multiple ? `Choose ${kind.label} files` : `Choose ${article} ${kind.label}${kind.label === 'picture' ? '' : ' file'}`}</span>
        {!compact && <span className="hint">or drop or paste {multiple ? 'them' : 'it'} here. {multiple ? 'They stay' : 'It stays'} on your device.</span>}
      </label>
      <p className="error" id={`${id}-error`} role="alert">{error}</p>
    </div>
  );
}
