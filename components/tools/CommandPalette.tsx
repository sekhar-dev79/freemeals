'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import type { ToolLink } from '@/lib/tools/registry';
import { searchTools } from '@/lib/tools/search';

/** Search every tool from anywhere in the section with Ctrl+K or Cmd+K. */
export function CommandPalette({ tools }: { tools: ToolLink[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const results = searchTools(tools, query);

  const open = () => {
    setQuery('');
    setActive(0);
    dialog.current?.showModal();
  };
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else open();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    // Newer browsers return a promise here, which React would mistake for a clean-up function.
    void list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  function go(tool?: ToolLink) {
    if (!tool) return;
    dialog.current?.close();
    router.push(tool.href);
  }
  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length) {
      event.preventDefault();
      setActive((active + step + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(results[active]);
    }
  }

  return (
    <>
      <button type="button" className="palette-button" onClick={open} aria-haspopup="dialog">
        <Search size={18} aria-hidden="true" />Search tools<kbd aria-hidden="true">Ctrl K</kbd>
      </button>
      <dialog ref={dialog} className="dialog palette" aria-label="Search tools" onClick={(event) => event.target === dialog.current && dialog.current.close()}>
        <div className="palette-body">
          <input
            className="input" type="text" role="combobox" aria-label="Search tools" aria-expanded="true" aria-controls={id} aria-autocomplete="list"
            aria-activedescendant={results.length ? `${id}-${active}` : undefined} placeholder="Merge, resize, count…" autoComplete="off"
            value={query} onChange={(event) => { setQuery(event.target.value); setActive(0); }} onKeyDown={onKeyDown}
          />
          <ul role="listbox" id={id} aria-label="Tools" ref={list}>
            {results.map((tool, i) => (
              <li key={tool.href} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseMove={() => setActive(i)} onClick={() => go(tool)}>
                <strong>{tool.name}</strong><span className="muted">{tool.category}</span>
              </li>
            ))}
          </ul>
          <p role="status" className={results.length ? 'visually-hidden' : ''}>{results.length ? `${results.length} tools` : 'No tool matches that. Try another word.'}</p>
        </div>
      </dialog>
    </>
  );
}
