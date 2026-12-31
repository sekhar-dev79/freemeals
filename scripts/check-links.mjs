// Opens every address on /resources and reports any that fail or have moved. Run it where the
// internet is not restricted, then update RESOURCES_CHECKED in lib/resources/list.ts.
import { readFile } from 'node:fs/promises';

const source = await readFile('lib/resources/list.ts', 'utf8');
const urls = [...source.matchAll(/url: '([^']+)'/g)].map((match) => match[1]);
const results = await Promise.all(
  urls.map(async (url) => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'User-Agent': 'Mozilla/5.0 (link check)' } });
      return { url, ok: response.ok, note: response.ok ? (new URL(response.url).host === new URL(url).host ? '' : `now at ${response.url}`) : `answered ${response.status}` };
    } catch (error) {
      return { url, ok: false, note: error.cause?.code ?? error.message };
    }
  }),
);
for (const { url, ok, note } of results) if (!ok || note) console.log(`${ok ? 'moved ' : 'FAILED'} ${url} ${note}`);
const failed = results.filter(({ ok }) => !ok).length;
console.log(`${urls.length - failed} of ${urls.length} links work.`);
process.exitCode = failed ? 1 : 0;
