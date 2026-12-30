'use client';

import { Copy, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Choices, CopyButton, StartOver, TextField } from '@/components/tools/fields';
import { CITATION_STYLES, SOURCE_TYPES, cite, htmlCitation, plainCitation, type CitationStyle, type Source, type SourceType } from '@/lib/processing/citations';

const FIELDS: Record<SourceType, [keyof Source, string, string?][]> = {
  book: [['year', 'Year', '2021'], ['publisher', 'Publisher'], ['edition', 'Edition (if not the first)', '2']],
  article: [['journal', 'Journal name'], ['year', 'Year', '2021'], ['volume', 'Volume', '12'], ['issue', 'Issue', '3'], ['pages', 'Pages', '45-67'], ['doi', 'DOI (if it has one)', '10.1000/xyz123']],
  website: [['site', 'Website name'], ['year', 'Year published', '2021'], ['url', 'Web address', 'https://']],
};
const EMPTY: Source = { type: 'book', authors: [{ first: '', last: '' }], title: '', year: '', publisher: '', edition: '', journal: '', volume: '', issue: '', pages: '', doi: '', site: '', url: '', accessed: '' };

export default function Citation() {
  const [style, setStyle] = useState<CitationStyle>('apa');
  const [source, setSource] = useState<Source>(EMPTY);
  const [copied, setCopied] = useState(false);
  const set = (change: Partial<Source>) => setSource({ ...source, ...change });
  const pieces = cite(style, source);
  const ready = Boolean(source.title.trim());
  async function copyFormatted() {
    const data = new ClipboardItem({ 'text/html': new Blob([htmlCitation(pieces)], { type: 'text/html' }), 'text/plain': new Blob([plainCitation(pieces)], { type: 'text/plain' }) });
    await navigator.clipboard.write([data]).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500); }, () => {});
  }
  return (
    <>
      <div className="controls">
        <Choices label="Style" value={style} onChange={setStyle} options={CITATION_STYLES} />
        <Choices label="What are you citing?" value={source.type} onChange={(type) => set({ type })} options={SOURCE_TYPES} />
      </div>
      <TextField label="Title" value={source.title} onChange={(title) => set({ title })} />
      <fieldset className="field">
        <legend>Authors</legend>
        <ul className="rows">
          {source.authors.map((author, i) => {
            const edit = (change: Partial<typeof author>) => set({ authors: source.authors.map((other, at) => (at === i ? { ...other, ...change } : other)) });
            return (
              <li key={i}>
                <input className="input" aria-label={`Author ${i + 1}, first names`} placeholder="First names" autoComplete="off" value={author.first} onChange={(event) => edit({ first: event.target.value })} />
                <input className="input" aria-label={`Author ${i + 1}, last name or organisation`} placeholder="Last name or organisation" autoComplete="off" value={author.last} onChange={(event) => edit({ last: event.target.value })} />
                <button type="button" className="icon-button" aria-label={`Remove author ${i + 1}`} disabled={source.authors.length === 1} onClick={() => set({ authors: source.authors.filter((_, at) => at !== i) })}><X /></button>
              </li>
            );
          })}
        </ul>
        <div><button type="button" className="button quiet" onClick={() => set({ authors: [...source.authors, { first: '', last: '' }] })}><Plus size={20} aria-hidden="true" />Add author</button></div>
      </fieldset>
      <div className="controls">
        {FIELDS[source.type].map(([key, label, placeholder]) => <TextField key={key} label={label} placeholder={placeholder} value={source[key] as string} onChange={(value) => set({ [key]: value })} />)}
        {source.type === 'website' && <TextField type="date" label="Date you read it" value={source.accessed} onChange={(accessed) => set({ accessed })} />}
      </div>
      <section className="result" aria-label="Result">
        {ready ? <p className="citation" role="status">{pieces.map((piece, i) => (piece.italic ? <i key={i}>{piece.text}</i> : <span key={i}>{piece.text}</span>))}</p> : <p className="muted">Fill in the title and your reference appears here.</p>}
        <div className="button-row">
          <button type="button" className="button" disabled={!ready} onClick={copyFormatted}><Copy size={20} aria-hidden="true" /><span aria-live="polite">{copied ? 'Copied' : 'Copy with italics'}</span></button>
          <CopyButton text={ready ? plainCitation(pieces) : ''} label="Copy plain text" quiet />
          <StartOver />
        </div>
      </section>
      <p className="hint">Check the result against your college’s guide, because many use their own version of a style.</p>
    </>
  );
}
