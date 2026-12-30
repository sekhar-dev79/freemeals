import Papa from 'papaparse';
import { ToolError } from './errors';

export type Table = string[][];

export function readCsv(text: string): { rows: Table; delimiter: string } {
  const result = Papa.parse<string[]>(text.replace(/^\uFEFF/, ''), { skipEmptyLines: false });
  const quote = result.errors.find((error) => error.type === 'Quotes');
  if (quote) throw new ToolError(`Row ${(quote.row ?? 0) + 1} has a quotation mark that is never closed.`);
  const rows = result.data;
  while (rows.length && rows.at(-1)!.every((cell) => cell === '')) rows.pop();
  if (!rows.length) throw new ToolError('There is no data here yet.');
  return { rows, delimiter: result.meta.delimiter };
}
export const writeCsv = (rows: Table, delimiter = ',') => Papa.unparse(rows, { delimiter, newline: '\r\n' });

/** Only turns text into numbers when nothing is lost, so 007 and long IDs stay as they are. */
function typed(cell: string): unknown {
  if (cell === '') return null;
  if (cell === 'true' || cell === 'false') return cell === 'true';
  return /^-?(0|[1-9]\d*)(\.\d+)?$/.test(cell) && String(Number(cell)) === cell ? Number(cell) : cell;
}
export function csvToJson(text: string, { convert }: { convert: boolean }): string {
  const { rows } = readCsv(text);
  const seen = new Map<string, number>();
  const names = rows[0]!.map((name, i) => {
    const base = name.trim() || `column ${i + 1}`;
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count > 1 ? `${base} (${count})` : base;
  });
  const records = rows.slice(1).filter((row) => row.some((cell) => cell !== '')).map((row) => Object.fromEntries(names.map((name, i) => [name, convert ? typed(row[i] ?? '') : (row[i] ?? '')])));
  return JSON.stringify(records, null, 2);
}

/** Nested values become columns such as "address.city". Lists of plain values are joined with "; ". */
function flatten(value: unknown, prefix = ''): Record<string, string> {
  if (value === null || value === undefined) return { [prefix]: '' };
  if (Array.isArray(value)) return { [prefix]: value.every((item) => typeof item !== 'object') ? value.join('; ') : JSON.stringify(value) };
  if (typeof value !== 'object') return { [prefix]: String(value) };
  return Object.assign({}, ...Object.entries(value).map(([key, inner]) => flatten(inner, prefix ? `${prefix}.${key}` : key))) as Record<string, string>;
}
export function jsonToCsv(text: string): string {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ToolError('That isn’t valid JSON. The JSON formatter can show you where the mistake is.');
  }
  // Some files wrap their list in one outer object.
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const lists = Object.values(data).filter(Array.isArray);
    data = lists.length === 1 ? lists[0] : [data];
  }
  if (!Array.isArray(data) || !data.length) throw new ToolError('CSV needs a list of records, such as [{"name": "Asha"}].');
  const records = data.map((item) => (item && typeof item === 'object' && !Array.isArray(item) ? flatten(item) : flatten(item, 'value')));
  const names = [...new Set(records.flatMap(Object.keys))];
  return writeCsv([names, ...records.map((record) => names.map((name) => record[name] ?? ''))]);
}

export interface CleanOptions {
  trim: boolean;
  emptyRows: boolean;
  emptyColumns: boolean;
  duplicates: boolean;
  tidyHeadings: boolean;
}
export function cleanCsv(rows: Table, options: CleanOptions): { rows: Table; notes: string[] } {
  const notes: string[] = [];
  const say = (count: number, one: string, many: string) => count && notes.push(count === 1 ? `1 ${one}` : `${count.toLocaleString('en-IN')} ${many}`);
  const width = Math.max(...rows.map((row) => row.length));
  const uneven = rows.filter((row) => row.length !== width).length;
  let table = rows.map((row) => [...row, ...Array<string>(width - row.length).fill('')]);
  say(uneven, 'short row filled in', 'short rows filled in');
  if (options.trim) {
    let changed = 0;
    table = table.map((row) => row.map((cell) => {
      const next = cell.replace(/[\s\u00a0\u200b]+/g, ' ').trim();
      if (next !== cell) changed++;
      return next;
    }));
    say(changed, 'cell with extra spaces tidied', 'cells with extra spaces tidied');
  }
  let [head = [], ...body] = table;
  const drop = (keep: (row: string[]) => boolean) => {
    const before = body.length;
    body = body.filter(keep);
    return before - body.length;
  };
  if (options.emptyRows) say(drop((row) => row.some((cell) => cell.trim())), 'empty row removed', 'empty rows removed');
  if (options.duplicates) {
    const seen = new Set<string>();
    say(drop((row) => { const key = JSON.stringify(row); return !seen.has(key) && Boolean(seen.add(key)); }), 'repeated row removed', 'repeated rows removed');
  }
  if (options.emptyColumns) {
    const keep = head.map((name, i) => Boolean(name.trim()) || body.some((row) => row[i]!.trim()));
    say(keep.filter((kept) => !kept).length, 'empty column removed', 'empty columns removed');
    head = head.filter((_, i) => keep[i]);
    body = body.map((row) => row.filter((_, i) => keep[i]));
  }
  if (options.tidyHeadings) {
    const names = new Set<string>();
    head = head.map((name, i) => {
      const base = name.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '_').replace(/^_|_$/g, '') || `column_${i + 1}`;
      let next = base;
      for (let n = 2; names.has(next); n++) next = `${base}_${n}`;
      names.add(next);
      return next;
    });
    notes.push('headings tidied');
  }
  return { rows: [head, ...body], notes };
}
