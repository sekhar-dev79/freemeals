'use client';

import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';
import { friendlyMessage } from '@/lib/processing/errors';
import { openForRendering, renderPage } from '@/lib/processing/pdf-render';

/** Opens a PDF for previews, and closes it when the file changes or the tool goes away. */
export function usePdf(file?: File) {
  const [state, setState] = useState<{ file: File; pdf?: PDFDocumentProxy; error?: string }>();
  useEffect(() => {
    if (!file) return;
    let current = true;
    let opened: PDFDocumentProxy | undefined;
    openForRendering(file).then(
      (pdf) => {
        opened = pdf;
        if (current) setState({ file, pdf });
        else void pdf.loadingTask.destroy();
      },
      (error) => current && setState({ file, error: friendlyMessage(error) }),
    );
    return () => {
      current = false;
      void opened?.loadingTask.destroy();
    };
  }, [file]);
  return state?.file === file ? state : undefined;
}

/** A page preview, drawn only once it is near the screen. */
export function PageThumbnail({ pdf, index, turn = 0 }: { pdf: PDFDocumentProxy; index: number; turn?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void pdf.getPage(index + 1).then((page) => {
          const { width, height } = page.getViewport({ scale: 1 });
          return renderPage(pdf, index, 280 / Math.max(width, height), element);
        }).catch(() => {}); // The preview stays blank; saving the file reports any real problem.
      },
      { rootMargin: '300px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [pdf, index]);
  return <span className="thumbnail"><canvas ref={canvas} style={{ rotate: `${turn}deg` }} role="img" aria-label={`Preview of page ${index + 1}`} /></span>;
}
