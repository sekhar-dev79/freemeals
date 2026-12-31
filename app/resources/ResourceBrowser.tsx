'use client';

import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { RESOURCES, RESOURCE_GROUPS, type ResourceGroup } from '@/lib/resources/list';

export function ResourceBrowser() {
  const [query, setQuery] = useState('');
  const [india, setIndia] = useState(false);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = RESOURCES.filter((resource) => {
    const text = `${resource.name} ${resource.description} ${resource.note ?? ''} ${RESOURCE_GROUPS[resource.group].name}`.toLowerCase();
    return (!india || resource.india) && words.every((word) => text.includes(word));
  });
  return (
    <>
      <div className="filters" role="search">
        <div className="field wide"><label htmlFor="resource-search">Search</label><input id="resource-search" type="search" className="input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Textbooks, coding, scholarships" /></div>
        <label className="check wide"><input type="checkbox" checked={india} onChange={(event) => setIndia(event.target.checked)} /><span>Only Indian sites</span></label>
      </div>
      <p className={shown.length ? 'visually-hidden' : 'notice'} role="status">{shown.length ? `${shown.length} resources` : 'Nothing matches that. Try a shorter word.'}</p>
      {(Object.keys(RESOURCE_GROUPS) as ResourceGroup[]).map((group) => {
        const items = shown.filter((resource) => resource.group === group);
        return items.length > 0 && (
          <section className="tool-group" key={group} aria-labelledby={group}>
            <div><h2 id={group}>{RESOURCE_GROUPS[group].name}</h2><p className="muted">{RESOURCE_GROUPS[group].description}</p></div>
            <ul className="tool-cards">
              {items.map((resource) => (
                <li key={resource.url}>
                  <a className="tool-card resource" href={resource.url} target="_blank" rel="noreferrer">
                    <span><strong>{resource.name}<ExternalLink size={16} aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span></strong>{resource.description}{resource.note && <span className="muted resource-note">{resource.note}</span>}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
