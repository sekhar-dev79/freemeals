'use client';

import { List, LocateFixed, Map as MapIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ListingCard } from '@/components/ListingCard';
import { useLocation } from '@/components/useLocation';
import { useSavedMeals } from '@/components/useSavedMeals';
import type { Coordinates } from '@/lib/meals/distance';
import { DEFAULT_FILTERS, filterMeals, filtersToQuery, type MealFilters } from '@/lib/meals/filter';
import { MEAL_KINDS, type Meal } from '@/lib/meals/types';

const PAGE = 30;
// Loaded only when someone asks for the map.
const MealMap = dynamic(() => import('./MealMap'), { ssr: false, loading: () => <p role="status">Loading the map…</p> });

export function FoodBrowser({ meals, initial, renderedAt }: { meals: Meal[]; initial: MealFilters; renderedAt: number }) {
  const [filters, setFilters] = useState(initial);
  const [near, setNear] = useState<Coordinates>();
  const [now, setNow] = useState(renderedAt);
  const [limit, setLimit] = useState(PAGE);
  const [view, setView] = useState<'list' | 'map'>('list');
  const [onlySaved, setOnlySaved] = useState(false);
  const { saved } = useSavedMeals();
  const { locate, busy, error } = useLocation((at) => {
    setNear(at);
    update({ sort: 'nearest' });
  });

  function update(change: Partial<MealFilters>) {
    const next = { ...filters, ...change };
    setFilters(next);
    setLimit(PAGE);
    // Keeps the filters in the link for sharing and the back button. Location is never part of it.
    window.history.replaceState(null, '', `/food${filtersToQuery(next)}`);
  }
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const results = useMemo(() => filterMeals(onlySaved ? meals.filter(({ id }) => saved.includes(id)) : meals, filters, now, near), [meals, filters, now, near, onlySaved, saved]);
  const filtered = Boolean(filters.q || filters.kind || filters.when || onlySaved || (near && filters.within));
  const pickedDate = /^\d/.test(filters.when);

  return (
    <>
      <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
        <div className="field wide">
          <label htmlFor="q">Search</label>
          <input id="q" className="input" type="search" value={filters.q} onChange={(e) => update({ q: e.target.value })} placeholder="City, pincode, temple or organiser" />
        </div>
        <div className="field">
          <label htmlFor="kind">Type of meal</label>
          <select id="kind" className="input" value={filters.kind} onChange={(e) => update({ kind: e.target.value as MealFilters['kind'] })}>
            <option value="">Any type</option>
            {Object.entries(MEAL_KINDS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="when">When</label>
          <select id="when" className="input" value={pickedDate ? '' : filters.when} onChange={(e) => update({ when: e.target.value })}>
            <option value="">{pickedDate ? 'On the chosen date' : 'Now and upcoming'}</option>
            <option value="now">On now</option>
            <option value="today">Today</option>
            <option value="tomorrow">Tomorrow</option>
            <option value="past">Finished</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="date">Or a date</label>
          <input id="date" className="input" type="date" value={pickedDate ? filters.when : ''} onChange={(e) => update({ when: e.target.value })} />
        </div>
        <div className="field wide">
          <div className="button-row">
            <button type="button" className="button" onClick={locate} disabled={busy}>
              <LocateFixed size={20} aria-hidden="true" />{busy ? 'Finding you…' : near ? 'Update my location' : 'Find meals near me'}
            </button>
            {near && (
              <label className="inline-label">Within
                <select className="input" value={filters.within} onChange={(e) => update({ within: Number(e.target.value) })}>
                  <option value={0}>any distance</option>{[2, 5, 10, 25, 50].map((km) => <option key={km} value={km}>{km} km</option>)}
                </select>
              </label>
            )}
            {(saved.length > 0 || onlySaved) && <label className="choice"><input type="checkbox" checked={onlySaved} onChange={(e) => { setOnlySaved(e.target.checked); setLimit(PAGE); }} />Only saved ({saved.length})</label>}
          </div>
          <p className="hint">Your location is only used on this device to sort the list. We never receive or save it.</p>
          <p className="error" role="alert">{error}</p>
        </div>
      </form>

      <div className="result-line">
        <h2 aria-live="polite">{results.length === 1 ? '1 meal' : `${results.length} meals`}</h2>
        <div className="button-row" style={{ alignItems: 'center' }}>
          <div className="segments" role="group" aria-label="View">
            <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={18} aria-hidden="true" />List</button>
            <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}><MapIcon size={18} aria-hidden="true" />Map</button>
          </div>
          <label htmlFor="sort">Sort by</label>
          <select id="sort" className="input" style={{ width: 'auto' }} value={filters.sort} onChange={(e) => update({ sort: e.target.value as MealFilters['sort'] })}>
            <option value="soonest">Soonest</option>
            {near && <option value="nearest">Nearest</option>}
            <option value="newest">Newest added</option>
          </select>
        </div>
      </div>

      {view === 'map' && results.length > 0 && (
        <>
          <MealMap results={results} near={near} now={now} />
          <p className="hint">The map pictures come from OpenStreetMap, which can see the area you are looking at.</p>
        </>
      )}
      {view === 'map' && results.length > 0 ? null : results.length ? (
        <ul className="listing-grid">
          {results.slice(0, limit).map((result) => <li key={result.meal.id}><ListingCard {...result} now={now} /></li>)}
        </ul>
      ) : (
        <div className="notice">
          <h3>{filtered ? 'No meals match your search' : 'No meals are listed yet'}</h3>
          <p>{filtered ? 'Try a nearby city or a different date. If you know of a meal here, please add it.' : 'If you know of a free meal that is open to everyone, please add it.'}</p>
          <div className="button-row">
            <Link className="button" href="/food/add">Add a meal</Link>
            {filtered && <button type="button" className="button quiet" onClick={() => { setOnlySaved(false); update(DEFAULT_FILTERS); }}>Clear filters</button>}
          </div>
        </div>
      )}
      {view === 'list' && results.length > limit && (
        <p style={{ marginTop: '1.5rem' }}><button type="button" className="button quiet" onClick={() => setLimit(limit + PAGE)}>Show more meals</button></p>
      )}
    </>
  );
}
