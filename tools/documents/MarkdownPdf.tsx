'use client';

import { FileDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { StartOver, TextArea, TextField } from '@/components/tools/fields';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { baseName } from '@/lib/processing/files';

const SAMPLE = `# My report

Write **bold**, *italic* and [links](https://example.com).

- First point
- Second point

| Subject | Marks |
| --- | --- |
| Physics | 88 |
`;

export default function MarkdownPdf() {
  const [text, setText] = useState(SAMPLE);
  const [title, setTitle] = useState('My report');
  const [page, setPage] = useState('');
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const { markdownPage } = await import('@/lib/processing/markdown');
      if (current) setPage(markdownPage(text, title || 'Document'));
    }, 200);
    return () => { current = false; clearTimeout(timer); };
  }, [text, title]);
  function print() {
    frame.current?.contentWindow?.focus();
    frame.current?.contentWindow?.print();
  }
  return (
    <>
      <FileDropzone kind={{ accept: '.md,.markdown,.txt,text/markdown,text/plain', label: 'Markdown' }} maxMb={5} compact onFiles={async ([file]) => { setTitle(baseName(file!.name)); setText(await file!.text()); }} />
      <TextField label="File name" value={title} onChange={setTitle} maxLength={100} />
      <div className="side-by-side">
        <TextArea label="Markdown" value={text} onChange={setText} rows={18} mono />
        <div className="field">
          <span className="label">Preview</span>
          {/* Scripts stay blocked. The other two permissions let this page open the print window. */}
          <iframe ref={frame} className="paper" title="Preview of your document" sandbox="allow-same-origin allow-modals" srcDoc={page} />
        </div>
      </div>
      <div className="button-row"><button type="button" className="button" onClick={print} disabled={!page}><FileDown size={20} aria-hidden="true" />Save as PDF</button><StartOver /></div>
      <p className="hint">Your print window opens. Choose “Save as PDF” as the printer.</p>
    </>
  );
}
