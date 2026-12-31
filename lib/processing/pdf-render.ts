import type { PDFDocumentProxy } from 'pdfjs-dist';
import { ToolError } from './errors';

const VENDOR = '/vendor/pdfjs';

/** Opens a PDF for drawing its pages. Reading happens in the library's own worker. */
export async function openForRendering(file: Blob): Promise<PDFDocumentProxy> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = `${VENDOR}/pdf.worker.min.mjs`;
  try {
    return await pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      cMapUrl: `${VENDOR}/cmaps/`,
      standardFontDataUrl: `${VENDOR}/standard_fonts/`,
      wasmUrl: `${VENDOR}/wasm/`,
      iccUrl: `${VENDOR}/iccs/`,
    }).promise;
  } catch (error) {
    if ((error as Error).name === 'PasswordException')
      throw new ToolError('This PDF is locked with a password. Open it in a PDF reader, print or save an unlocked copy, then try again.');
    throw new ToolError('This PDF couldn’t be opened. It may be damaged, or not a PDF.');
  }
}

/** Draws one page. `scale` 1 is 72 dots per inch. */
export async function renderPage(pdf: PDFDocumentProxy, index: number, scale: number, canvas = document.createElement('canvas')): Promise<HTMLCanvasElement> {
  const page = await pdf.getPage(index + 1);
  const viewport = page.getViewport({ scale });
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, viewport }).promise;
  page.cleanup();
  return canvas;
}

export const canvasToBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new ToolError('This page is too large for this device. Choose a lower resolution.'))), type, quality),
  );
