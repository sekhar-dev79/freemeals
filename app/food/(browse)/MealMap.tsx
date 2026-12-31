'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { Coordinates } from '@/lib/meals/distance';
import type { MealResult } from '@/lib/meals/filter';
import { formatDay, formatHours } from '@/lib/meals/schedule';

const INDIA: L.LatLngBoundsLiteral = [[8, 69], [34, 96]];
/** More markers than this would make a phone struggle. */
const MOST = 400;

/** Built with DOM calls, never HTML strings, because names and addresses come from the public. */
function card({ meal, occurrence }: MealResult, now: number): HTMLElement {
  const box = document.createElement('div');
  const link = Object.assign(document.createElement('a'), { href: `/food/${meal.id}`, textContent: meal.title });
  const when = Object.assign(document.createElement('p'), { textContent: `${occurrence.state === 'active' ? 'On now' : formatDay(occurrence.date, now)}, ${formatHours(meal)}` });
  const where = Object.assign(document.createElement('p'), { textContent: `${meal.address}, ${meal.city}` });
  box.append(link, when, where);
  return box;
}

export default function MealMap({ results, near, now }: { results: MealResult[]; near?: Coordinates; now: number }) {
  const element = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(undefined);
  const layer = useRef<L.LayerGroup>(undefined);
  useEffect(() => {
    const created = L.map(element.current!, { scrollWheelZoom: false }).fitBounds(INDIA);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(created);
    // Scrolling the page shouldn't zoom the map until someone has clicked into it.
    created.on('focus', () => created.scrollWheelZoom.enable()).on('blur', () => created.scrollWheelZoom.disable());
    map.current = created;
    layer.current = L.layerGroup().addTo(created);
    return () => { created.remove(); map.current = undefined; };
  }, []);

  // Moving the map on every clock tick would be annoying, so it only follows real changes.
  const key = `${results.map(({ meal }) => meal.id).join()} ${near?.latitude} ${near?.longitude}`;
  const shown = useRef('');
  useEffect(() => {
    if (!map.current || !layer.current || shown.current === key) return;
    shown.current = key;
    layer.current.clearLayers();
    const points: L.LatLngTuple[] = [];
    for (const result of results.slice(0, MOST)) {
      const at: L.LatLngTuple = [result.meal.latitude, result.meal.longitude];
      points.push(at);
      const icon = L.divIcon({ className: `map-pin${result.occurrence.state === 'active' ? ' now' : ''}`, iconSize: [28, 28] });
      L.marker(at, { icon, title: result.meal.title, alt: result.meal.title }).bindPopup(() => card(result, now)).addTo(layer.current);
    }
    if (near) {
      L.circleMarker([near.latitude, near.longitude], { radius: 8, weight: 3, color: '#fff', fillColor: '#1e53c6', fillOpacity: 1, interactive: false }).addTo(layer.current);
      // The closest few, so the map opens on the visitor's own area.
      points.splice(5);
      points.push([near.latitude, near.longitude]);
    }
    if (points.length) map.current.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 });
  }, [key, results, near, now]);
  return (
    <>
      <div ref={element} className="map" role="region" aria-label="Map of meals. The list view has the same meals." />
      {results.length > MOST && <p className="hint">The map shows the first {MOST}. Search or filter to see others.</p>}
    </>
  );
}
