import { ToolError } from './errors';

/** Reads "1-3, 5, 8-" into groups of zero-based page numbers: one group for each part. */
export function parsePageRanges(text: string, pageCount: number): number[][] {
  const parts = text.split(/[,;\n]/).map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new ToolError('Enter the pages you want, for example 1-3, 5.');
  return parts.map((part) => {
    const match = /^(\d+)?\s*(-|–|to)?\s*(\d+)?$/i.exec(part);
    if (!match || (!match[1] && !match[3])) throw new ToolError(`“${part}” isn’t a page or range. Write it like 5 or 2-6.`);
    const from = Number(match[1] ?? 1);
    const to = match[2] ? Number(match[3] ?? pageCount) : from;
    for (const page of [from, to])
      if (page < 1 || page > pageCount) throw new ToolError(`Page ${page} doesn’t exist. This PDF has ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}.`);
    const step = from <= to ? 1 : -1;
    return Array.from({ length: Math.abs(to - from) + 1 }, (_, i) => from - 1 + i * step);
  });
}
