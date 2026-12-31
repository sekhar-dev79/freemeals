'use client';

import Link from 'next/link';
import { useId, useState, type ReactNode } from 'react';
import type { ToolLink } from '@/lib/tools/registry';
import { searchTools } from '@/lib/tools/search';

export function ToolIndex({ tools, cards, categories }: { tools: ToolLink[]; cards: Record<string, ReactNode>; categories: { slug: string; name: string; description: string }[] }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const results = searchTools(tools, query);
  const grid = (list: ToolLink[]) => <ul className="tool-cards">{list.map((tool) => <li key={tool.href}>{cards[tool.href]}</li>)}</ul>;
  return (
    <>
      <div className="field" role="search">
        <label htmlFor={id}>What do you need to do?</label>
        <input id={id} type="search" className="input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Merge a PDF, shrink a photo, count words" />
      </div>
      <p className="visually-hidden" role="status">{query && `${results.length} tools found`}</p>
      {query ? (
        results.length ? grid(results) : <p className="notice">No tool matches “{query}”. Try another word, such as “photo” or “size”.</p>
      ) : (
        <>
          <nav aria-label="Categories" className="button-row">{categories.map(({ slug, name }) => <a key={slug} className="chip" href={`#${slug}`}>{name}</a>)}</nav>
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
