'use client';

import Link from 'next/link';
import { useId, useState, type ReactNode } from 'react';
import { useFavourites, useRecent } from '@/components/tools/ToolTracker';
import { search, type SearchItem } from '@/lib/search';

export function ToolIndex({ tools, cards, categories }: { tools: SearchItem[]; cards: Record<string, ReactNode>; categories: { slug: string; name: string; description: string }[] }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [favourites = []] = useFavourites();
  const [recent = []] = useRecent();
  const results = search(tools, query);
  const byId = (toolId: string) => tools.find(({ href }) => href === `/tools/${toolId.replace('-', '/')}`);
  const mine = [...new Set([...favourites, ...recent.slice(0, 6)])].flatMap((toolId) => byId(toolId) ?? []).slice(0, Math.max(6, favourites.length));
  const grid = (list: SearchItem[]) => <ul className="tool-cards">{list.map((tool) => <li key={tool.href}>{cards[tool.href]}</li>)}</ul>;
  return (
    <>
      <div className="field" role="search">
        <label htmlFor={id}>What do you need to do?</label>
        <input id={id} type="search" className="input large" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Merge a PDF, shrink a photo, count words" />
      </div>
      <p className="visually-hidden" role="status">{query && `${results.length} tools found`}</p>
      {query ? (
        results.length ? grid(results) : <p className="notice">No tool matches “{query}”. Try another word, such as “photo” or “size”.</p>
      ) : (
        <>
          <nav aria-label="Categories" className="button-row">{categories.map(({ slug, name }) => <a key={slug} className="chip" href={`#${slug}`}>{name}</a>)}</nav>
          {mine.length > 0 && (
            <section className="tool-group" aria-labelledby="mine">
              <div><h2 id="mine">Your tools</h2><p className="muted">Favourites first, then the ones you used last. Kept on this device.</p></div>
              {grid(mine)}
            </section>
          )}
          {categories.map(({ slug, name, description }) => (
            <section className="tool-group" key={slug} aria-labelledby={slug}>
              <div><h2 id={slug}><Link href={`/tools/${slug}`}>{name}</Link></h2><p className="muted">{description}</p></div>
              {grid(tools.filter((tool) => tool.href.startsWith(`/tools/${slug}/`)))}
            </section>
          ))}
        </>
      )}
    </>
  );
}
