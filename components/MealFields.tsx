'use client';

import { LocateFixed, Search } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { Coordinates } from '@/lib/meals/distance';
import type { FieldErrors, MealField } from '@/lib/meals/submission';
import { MEAL_KINDS, type Meal } from '@/lib/meals/types';
import { useLocation } from './useLocation';

export type MealDraft = Omit<Meal, 'id' | 'createdAt'> & { contactPublic?: boolean };

interface Place {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: { city?: string; town?: string; village?: string; county?: string; postcode?: string };
}
const WEEK = [['Mon', 1], ['Tue', 2], ['Wed', 3], ['Thu', 4], ['Fri', 5], ['Sat', 6], ['Sun', 0]] as const;

/** Every field of a listing. The public form and the admin editor both use it. */
export function MealFields({ today, errors, initial }: { today: string; errors: FieldErrors<MealField>; initial?: MealDraft }) {
  const [repeats, setRepeats] = useState(!initial?.days ? 'once' : initial.days.length === 7 ? 'daily' : 'weekly');
  const [address, setAddress] = useState(initial?.address ?? '');
  const [city, setCity] = useState(initial?.city ?? '');
  const [pincode, setPincode] = useState(initial?.pincode ?? '');
  const [at, setAt] = useState<Coordinates | undefined>(initial);
  const [places, setPlaces] = useState<Place[]>();
  const [search, setSearch] = useState<'idle' | 'busy' | 'failed'>('idle');
  const location = useLocation((found) => { setAt(found); setPlaces(undefined); });

  // Runs only when the button is pressed. OpenStreetMap doesn't allow searching on every keystroke.
  async function findAddress() {
    setSearch('busy');
    setPlaces(undefined);
    try {
      const query = new URLSearchParams({ format: 'jsonv2', addressdetails: '1', limit: '5', countrycodes: 'in', q: [address, city].filter(Boolean).join(', ') });
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${query}`);
      if (!response.ok) throw new Error(String(response.status));
      setPlaces(await response.json());
      setSearch('idle');
    } catch {
      setSearch('failed');
    }
  }
  function choose(place: Place) {
    setAt({ latitude: Number(place.lat), longitude: Number(place.lon) });
    setCity((current) => current || place.address?.city || place.address?.town || place.address?.village || place.address?.county || '');
    setPincode((current) => current || place.address?.postcode?.replace(/\D/g, '').slice(0, 6) || '');
    setPlaces(undefined);
  }
  const field = (name: MealField, label: string, input: (props: { id: string; name: string; className: string; 'aria-invalid': boolean; 'aria-describedby': string }) => ReactNode, hint?: string) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && <p className="hint" id={`${name}-hint`}>{hint}</p>}
      {input({ id: name, name, className: 'input', 'aria-invalid': Boolean(errors[name]), 'aria-describedby': `${hint ? `${name}-hint ` : ''}${name}-error` })}
      <p className="error" id={`${name}-error`}>{errors[name]}</p>
    </div>
  );

  return (
    <>
      {field('title', 'Name of the meal', (p) => <input {...p} defaultValue={initial?.title} maxLength={140} placeholder="Sunday lunch at the community hall" />)}
      {field('kind', 'Type', (p) => (
        <select {...p} defaultValue={initial?.kind ?? ''}>
          <option value="" disabled>Choose one</option>
          {Object.entries(MEAL_KINDS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      ))}
      {field('organizer', 'Who is running it?', (p) => <input {...p} defaultValue={initial?.organizer} maxLength={140} placeholder="Temple, group or person" />)}
      {field('description', 'Anything people should know? (optional)', (p) => <textarea {...p} defaultValue={initial?.description} rows={3} maxLength={1000} />)}

      <fieldset className="panel">
        <legend className="visually-hidden">Place</legend>
        {field('address', 'Address', (p) => <textarea {...p} rows={2} maxLength={500} autoComplete="off" value={address} onChange={(e) => { setAddress(e.target.value); if (!initial) setAt(undefined); }} />, 'Include a landmark if it helps.')}
        <div className="columns">
          {field('city', 'City, town or village', (p) => <input {...p} maxLength={100} value={city} onChange={(e) => setCity(e.target.value)} />)}
          {field('pincode', 'Pincode (optional)', (p) => <input {...p} inputMode="numeric" maxLength={6} value={pincode} onChange={(e) => setPincode(e.target.value)} />)}
        </div>
        <div className="field" role="group" aria-labelledby="location-label">
          <span className="label" id="location-label">Map location</span>
          <p className="hint">Finding the address sends it to OpenStreetMap. If you are at the meal now, you can use your location instead, and it will be saved with this listing.</p>
          <div className="button-row">
            <button type="button" className="button quiet" onClick={findAddress} disabled={address.trim().length < 3 || search === 'busy'} data-invalid={Boolean(errors.location)} aria-describedby="location-error"><Search size={20} aria-hidden="true" />{search === 'busy' ? 'Searching…' : 'Find this address'}</button>
            <button type="button" className="button quiet" onClick={location.locate} disabled={location.busy}><LocateFixed size={20} aria-hidden="true" />{location.busy ? 'Finding you…' : 'I’m at the meal now'}</button>
          </div>
          <div aria-live="polite">
            {places?.length === 0 && <p>No match. Try a nearby landmark, or just the area and city.</p>}
            {search === 'failed' && <p className="error">The address search isn’t working right now. Try again shortly.</p>}
            {location.error && <p className="error">{location.error}</p>}
            {at && <p className="live">Map location set. <a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${at.latitude},${at.longitude}`} target="_blank" rel="noreferrer">Check it</a></p>}
            {!at && places && places.length > 0 && <p>Choose the right place:</p>}
          </div>
          {!!places?.length && <ul className="places">{places.map((place) => <li key={place.place_id}><button type="button" onClick={() => choose(place)}>{place.display_name}</button></li>)}</ul>}
          <input type="hidden" name="latitude" value={at?.latitude ?? ''} />
          <input type="hidden" name="longitude" value={at?.longitude ?? ''} />
          <p className="error" id="location-error">{!at && errors.location}</p>
        </div>
      </fieldset>

      <fieldset className="panel">
        <legend className="visually-hidden">Date and time</legend>
        <fieldset className="field">
          <legend>How often does it run?</legend>
          <div className="choices">
            {[['once', 'One day only'], ['daily', 'Every day'], ['weekly', 'Certain days each week']].map(([value, label]) => (
              <label className="choice" key={value}><input type="radio" name="repeats" value={value} checked={repeats === value} onChange={() => setRepeats(value!)} />{label}</label>
            ))}
          </div>
        </fieldset>
        {repeats === 'weekly' && (
          <fieldset className="field">
            <legend>Which days?</legend>
            <div className="choices">
              {WEEK.map(([label, value], i) => (
                <label className="choice" key={value}><input type="checkbox" name="days" value={value} defaultChecked={initial?.days?.includes(value)} aria-invalid={i === 0 && Boolean(errors.days)} aria-describedby="days-error" />{label}</label>
              ))}
            </div>
            <p className="error" id="days-error">{errors.days}</p>
          </fieldset>
        )}
        {field('date', repeats === 'once' ? 'Date' : 'Starting from', (p) => <input {...p} type="date" min={initial ? undefined : today} defaultValue={initial?.eventDate ?? today} />)}
        <div className="columns">
          {field('start', 'Starts at', (p) => <input {...p} type="time" defaultValue={initial?.startTime} />)}
          {field('end', 'Ends at (optional)', (p) => <input {...p} type="time" defaultValue={initial?.endTime} />)}
        </div>
      </fieldset>

      {field('contact', 'Phone number or email', (p) => <input {...p} defaultValue={initial?.contact} maxLength={200} autoComplete="off" />, 'Only admins see this, so they can check the details with you.')}
      <label className="check"><input type="checkbox" name="contactPublic" defaultChecked={initial?.contactPublic} /><span>{initial ? 'The organiser asked for this contact to be shown on the public listing.' : 'I run this meal, and I want this contact shown on the public listing.'}</span></label>
    </>
  );
}
