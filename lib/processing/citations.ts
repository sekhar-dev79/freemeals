export const CITATION_STYLES = { apa: 'APA (7th)', mla: 'MLA (9th)', harvard: 'Harvard', ieee: 'IEEE' } as const;
export type CitationStyle = keyof typeof CITATION_STYLES;
export const SOURCE_TYPES = { book: 'Book', article: 'Journal article', website: 'Web page' } as const;
export type SourceType = keyof typeof SOURCE_TYPES;

export interface Author {
  first: string;
  last: string;
}
export interface Source {
  type: SourceType;
  authors: Author[];
  title: string;
  year: string;
  publisher: string;
  edition: string;
  journal: string;
  volume: string;
  issue: string;
  pages: string;
  doi: string;
  site: string;
  url: string;
  /** YYYY-MM-DD */
  accessed: string;
}
/** Text in pieces, so italics survive on screen and when copied into a document. */
export interface Piece {
  text: string;
  italic?: boolean;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function readable(date: string, short: boolean): string {
  const [y, m, d] = date.split('-').map(Number);
  if (!y || !m || !d) return '';
  const month = MONTHS[m - 1]!;
  return `${d} ${short && month.length > 4 ? `${month.slice(0, 3)}.` : month} ${y}`;
}
const initials = (first: string, gap = ' ') => first.split(/[\s.]+/).filter(Boolean).map((name) => name.split('-').map((part) => `${part.charAt(0).toUpperCase()}.`).join('-')).join(gap);
const list = (names: string[], last: string, comma = true) => (names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')}${comma && names.length > 2 ? ',' : ''} ${last} ${names.at(-1)}`);
const ordinal = (edition: string) => {
  const n = Number.parseInt(edition, 10);
  if (!n) return edition.replace(/\s*(ed\.?|edition)$/i, '');
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th');
  return `${n}${suffix}`;
};
const dashed = (pages: string) => pages.replace(/\s*[-–]\s*/g, '–');
const isRange = (pages: string) => /[-–,]/.test(pages);
const doiUrl = (doi: string) => (doi ? `https://doi.org/${doi.replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, '')}` : '');
const stop = (text: string) => (/[.!?]$/.test(text) ? '' : '.');

function authorsFor(style: CitationStyle, authors: Author[]): string {
  const known = authors.filter(({ first, last }) => first.trim() || last.trim()).map(({ first, last }) => ({ first: first.trim(), last: last.trim() }));
  if (!known.length) return '';
  const inverted = ({ first, last }: Author, gap = ' ') => [last, initials(first, gap)].filter(Boolean).join(', ');
  if (style === 'apa') {
    const names = known.map((author) => inverted(author));
    if (names.length > 20) return `${names.slice(0, 19).join(', ')}, . . . ${names.at(-1)}`;
    return names.length === 2 ? `${names[0]}, & ${names[1]}` : list(names, '&');
  }
  if (style === 'mla') {
    const first = [known[0]!.last, known[0]!.first].filter(Boolean).join(', ');
    if (known.length === 1) return first;
    if (known.length > 2) return `${first}, et al.`;
    return `${first}, and ${[known[1]!.first, known[1]!.last].filter(Boolean).join(' ')}`;
  }
  if (style === 'harvard') return known.length > 3 ? `${inverted(known[0]!, '')} et al.` : list(known.map((author) => inverted(author, '')), 'and', false);
  const names = known.map(({ first, last }) => [initials(first), last].filter(Boolean).join(' '));
  return names.length > 6 ? `${names[0]} et al.` : list(names, 'and');
}

/** Builds a reference from the fields that are filled in, and leaves out the rest. */
export function cite(style: CitationStyle, source: Source): Piece[] {
  const s = Object.fromEntries(Object.entries(source).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])) as unknown as Source;
  const who = authorsFor(style, s.authors);
  const out: Piece[] = [];
  const add = (text: string | false | '' | undefined, italic = false) => { if (text) out.push(italic ? { text, italic } : { text }); };
  const title = s.title || 'Untitled';
  const doi = doiUrl(s.doi);
  const pages = dashed(s.pages);
  const edition = s.edition && !/^1(st)?$/i.test(s.edition) ? ordinal(s.edition) : '';

  if (style === 'apa') {
    const year = `(${s.year || 'n.d.'}).`;
    // With no author, the title moves to the front.
    if (who) add(`${who}${stop(who)} ${year} `);
    const heading = () => {
      if (s.type === 'article') add(`${title}${stop(title)} `);
      else {
        add(title, true);
        add(s.type === 'book' && edition ? ` (${edition} ed.). ` : `${stop(title)} `);
      }
    };
    heading();
    if (!who) add(`${year} `);
    if (s.type === 'book') add(s.publisher && `${s.publisher}${stop(s.publisher)}`);
    if (s.type === 'article') {
      add([s.journal, s.volume].filter(Boolean).join(', '), true);
      add(s.issue && `(${s.issue})`);
      add(`${pages ? `, ${pages}` : ''}.`);
    }
    if (s.type === 'website') add(s.site && s.site !== who && `${s.site}${stop(s.site)}`);
    add((doi || (s.type !== 'book' && s.url)) && ` ${doi || s.url}`);
  } else if (style === 'mla') {
    add(who && `${who}${stop(who)} `);
    if (s.type === 'book') {
      add(title, true);
      add(`${stop(title)} ${[edition && `${edition} ed.`, s.publisher, s.year].filter(Boolean).join(', ')}.`);
    } else {
      add(`“${title}${stop(title)}” `);
      add(s.type === 'article' ? s.journal : s.site, true);
      const place = s.type === 'article' ? s.journal : s.site;
      const details = [s.volume && s.type === 'article' && `vol. ${s.volume}`, s.issue && s.type === 'article' && `no. ${s.issue}`, s.year, pages && s.type === 'article' && `${isRange(pages) ? 'pp.' : 'p.'} ${pages}`, doi || s.url.replace(/^https?:\/\//, '')].filter(Boolean).join(', ');
      add(`${place && details ? ', ' : ''}${details}.`);
      add(s.type === 'website' && s.accessed && ` Accessed ${readable(s.accessed, true)}.`);
    }
  } else if (style === 'harvard') {
    const year = `(${s.year || 'no date'})`;
    if (who) add(`${who} ${year} `);
    if (s.type === 'article') add(`‘${title}’`);
    else add(title, true);
    if (!who) add(` ${year}`);
    if (s.type === 'book') add(`${edition ? `. ${edition} edn` : ''}. ${s.publisher ? `${s.publisher}.` : ''}`);
    if (s.type === 'article') {
      add(s.journal && ', ');
      add(s.journal, true);
      add(`${s.volume ? `, ${s.volume}` : ''}${s.issue ? `(${s.issue})` : ''}${pages ? `, ${isRange(pages) ? 'pp.' : 'p.'} ${pages}` : ''}.`);
      add(doi && ` Available at: ${doi}.`);
    }
    if (s.type === 'website') add(`.${s.site ? ` ${s.site}.` : ''}${s.url ? ` Available at: ${s.url}` : ''}${s.accessed ? ` (Accessed: ${readable(s.accessed, false)})` : ''}${s.url || s.accessed ? '.' : ''}`);
  } else {
    add(who && `${who}, `);
    if (s.type === 'book') {
      add(title, true);
      add(`${edition ? `, ${edition} ed` : ''}. ${[s.publisher, s.year].filter(Boolean).join(', ')}.`);
    } else {
      add(`“${title}${s.type === 'website' ? stop(title) : ','}” `);
      add(s.type === 'article' ? s.journal : s.site, true);
      if (s.type === 'article') {
const details = [s.volume && `vol. ${s.volume}`, s.issue && `no. ${s.issue}`, pages && `${isRange(pages) ? 'pp.' : 'p.'} ${pages}`, s.year, doi && `doi: ${doi.slice('https://doi.org/'.length)}`].filter(Boolean).join(', ');
        add(`${s.journal && details ? ', ' : ''}${details}.`);
      } else add(`${s.site ? '. ' : ''}${s.year ? `${s.year}. ` : ''}${s.accessed ? `Accessed: ${ieeeDate(s.accessed)}. ` : ''}${s.url ? `[Online]. Available: ${s.url}` : ''}`);
    }
  }
  return out.map((piece) => ({ ...piece, text: piece.text.replace(/ {2,}/g, ' ') })).filter((piece) => piece.text);
}
function ieeeDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  const month = MONTHS[(m ?? 1) - 1]!;
  return `${month.length > 4 ? `${month.slice(0, 3)}.` : month} ${d}, ${y}`;
}
export const plainCitation = (pieces: Piece[]) => pieces.map(({ text }) => text).join('').trim();
const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const htmlCitation = (pieces: Piece[]) => pieces.map(({ text, italic }) => (italic ? `<i>${escapeHtml(text)}</i>` : escapeHtml(text))).join('');
