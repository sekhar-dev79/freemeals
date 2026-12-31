import DOMPurify from 'dompurify';
import { marked } from 'marked';

const STYLE = `
  @page { size: A4; margin: 18mm; }
  * { box-sizing: border-box; }
  body { margin: 0; color: #18202e; background: #fff; font: 11pt/1.55 Georgia, 'Noto Serif', 'Noto Sans Telugu', 'Noto Sans Devanagari', serif; overflow-wrap: anywhere; }
  h1, h2, h3, h4 { font-family: system-ui, 'Noto Sans', sans-serif; line-height: 1.2; break-after: avoid; }
  h1 { font-size: 22pt; margin: 0 0 12pt; } h2 { font-size: 16pt; margin: 18pt 0 6pt; } h3 { font-size: 13pt; margin: 14pt 0 4pt; }
  p, ul, ol, blockquote, pre, table { margin: 0 0 9pt; }
  blockquote { padding-left: 12pt; border-left: 3pt solid #c5cedb; color: #525d70; }
  code, pre { font: 9.5pt/1.45 ui-monospace, Menlo, Consolas, monospace; background: #f1f4f8; border-radius: 3pt; }
  code { padding: 0 3pt; } pre { padding: 8pt; white-space: pre-wrap; break-inside: avoid; } pre code { padding: 0; }
  table { border-collapse: collapse; } th, td { border: 1px solid #c5cedb; padding: 4pt 7pt; text-align: left; } tr, img { break-inside: avoid; }
  img { max-width: 100%; } a { color: #1f55c9; } hr { border: 0; border-top: 1px solid #c5cedb; margin: 14pt 0; }
  @media screen { body { padding: 24px; } }`;

/** A complete page for printing. Anything that could run is removed first. */
export function markdownPage(markdown: string, title: string): string {
  const body = DOMPurify.sanitize(marked.parse(markdown, { async: false, gfm: true }), { FORBID_TAGS: ['style', 'form', 'iframe'], FORBID_ATTR: ['style'] });
  const safeTitle = title.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${safeTitle}</title><style>${STYLE}</style></head><body>${body}</body></html>`;
}
