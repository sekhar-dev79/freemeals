'use client';

import { ExternalLink, Search, Utensils } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { search, type SearchItem } from '@/lib/search';

const OPEN = 'open-search';
/** Opens the search from anywhere on the page. */
export const openSearch = () => window.dispatchEvent(new Event(OPEN));

let index: Promise<SearchItem[]> | undefined;
const loadIndex = () => {
  index ??= fetch('/search-index.json').then((response) => {
    if (!response.ok) throw new Error(String(response.status));
    return response.json() as Promise<SearchItem[]>;
  });
  index.catch(() => (index = undefined));
  return index;
};
/** Shown before anything is typed. */
const START = ['/food', '/tools/image/compress', '/tools/pdf/merge', '/tools/pdf/from-images', '/tools/calculators/gpa', '/resources', '/food/add'];
const SHOWN = 30;

/** Finds any tool, resource or page. Opens with Ctrl+K, Cmd+K or "/". */
export function SiteSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const [items, setItems] = useState<SearchItem[]>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const open = useCallback(() => {
    setQuery('');
    setActive(0);
    setFailed(false);
    if (!dialog.current?.open) dialog.current?.showModal();
    loadIndex().then(setItems, () => setFailed(true));
  }, []);
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName));
      const shortcut = event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
      if (!shortcut && (event.key !== '/' || typing || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]'))) return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else open();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN, open);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN, open);
    };
  }, [open]);
  useEffect(() => {
    // Newer browsers return a promise here, which React would mistake for a clean-up function.
    void list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const text = query.trim();
  const found = items ? (text ? search(items, text).slice(0, SHOWN) : START.flatMap((href) => items.find((item) => item.href === href) ?? [])) : [];
  // Meal listings change all the time, so they are searched on their own page.
  // They are offered only once the rest has loaded, or a quick Enter would go to the wrong place.
  const results: SearchItem[] = text && (items || failed) ? [...found, { href: `/food?q=${encodeURIComponent(text)}`, name: `Look for meals in “${text}”`, kind: 'Meals', text: '' }] : found;
  /** Starts loading as soon as someone reaches for the search. */
  const prepare = () => void loadIndex().catch(() => {});

  function go(item?: SearchItem) {
    if (!item) return;
    dialog.current?.close();
    if (item.external) window.open(item.href, '_blank', 'noopener,noreferrer');
    else router.push(item.href);
  }
  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length) {
      event.preventDefault();
      setActive((active + step + results.length) % results.length);
    } else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      go(results[active]);
    }
  }
  return (
    <>
      <button type="button" className="search-button" onClick={open} onPointerEnter={prepare} onFocus={prepare} aria-haspopup="dialog" aria-keyshortcuts="Control+K"><Search size={20} aria-hidden="true" /><span>Search</span><kbd aria-hidden="true" /></button>
      <dialog ref={dialog} className="dialog palette" aria-label="Search" onClick={(event) => event.target === dialog.current && dialog.current.close()}>
        <div className="palette-body">
          <div className="palette-input">
            <Search size={22} aria-hidden="true" />
            <input type="text" role="combobox" aria-label="Search tools, resources and pages" aria-expanded="true" aria-controls={id} aria-autocomplete="list" aria-activedescendant={results.length ? `${id}-${active}` : undefined}
              placeholder="Search tools, resources and pages" autoComplete="off" spellCheck={false} enterKeyHint="go" value={query} onChange={(event) => { setQuery(event.target.value); setActive(0); }} onKeyDown={onKeyDown} />
            <button type="button" className="text-button" onClick={() => dialog.current?.close()}>Close</button>
          </div>
          <ul role="listbox" id={id} aria-label="Matches" ref={list}>
            {results.map((item, i) => (
              <li key={item.href} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseMove={() => i !== active && setActive(i)} onClick={() => go(item)}>
                <span>{item.kind === 'Meals' && <Utensils size={18} aria-hidden="true" />}{item.name}{item.external && <ExternalLink size={15} aria-hidden="true" />}</span><span className="muted">{item.kind}</span>
              </li>
            ))}
          </ul>
          <p role="status" className={failed || !items ? 'palette-note' : 'visually-hidden'}>{failed ? 'Search couldn’t load. Check your connection and try again.' : !items ? 'Loading…' : `${results.length} results`}</p>
        </div>
      </dialog>
    </>
  );
}
