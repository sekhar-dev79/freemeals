'use client';

import { Check, LocateFixed, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { useLocation } from '@/components/useLocation';
import { submitMeal, type FormResult } from '@/lib/meals/actions';
import type { Coordinates } from '@/lib/meals/distance';
import type { MealField } from '@/lib/meals/submission';
import { MEAL_KINDS } from '@/lib/meals/types';

interface Place {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  address?: { city?: string; town?: string; village?: string; county?: string; postcode?: string };
}
const WEEK = [['Mon', 1], ['Tue', 2], ['Wed', 3], ['Thu', 4], ['Fri', 5], ['Sat', 6], ['Sun', 0]] as const;

export function AddMealForm({ today }: { today: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<FormResult<MealField>>();
  const [sending, startSending] = useTransition();
  const [repeats, setRepeats] = useState('once');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [at, setAt] = useState<Coordinates>();
  const [places, setPlaces] = useState<Place[]>();
  const [search, setSearch] = useState<'idle' | 'busy' | 'failed'>('idle');
  const location = useLocation((found) => { setAt(found); setPlaces(undefined); });
  const errors = (result && !result.ok && result.errors) || {};

  // After each attempt, go to the first field that needs fixing, or to the thank-you message.
  useEffect(() => {
    if (result?.ok) window.scrollTo({ top: 0 });
    else if (result) form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus();
  }, [result]);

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
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startSending(async () => {
      let next: FormResult<MealField>;
      try {
        next = await submitMeal(data);
      } catch {
        next = { ok: false, message: 'We could not send this. Check your connection and try again. Your details are still here.' };
      }
      setResult(next);
    });
  }

  if (result?.ok)
    return (
      <div className="notice" role="status">
        <h2>Thank you, we have your meal</h2>
        <p>It will appear on the site once an admin has checked it.</p>
        <Link className="button" href="/food">Browse meals</Link>
      </div>
    );

  const field = (name: MealField, label: string, input: (props: { id: string; name: string; className: string; 'aria-invalid': boolean; 'aria-describedby': string }) => ReactNode, hint?: string) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && <p className="hint" id={`${name}-hint`}>{hint}</p>}
      {input({ id: name, name, className: 'input', 'aria-invalid': Boolean(errors[name]), 'aria-describedby': `${hint ? `${name}-hint ` : ''}${name}-error` })}
      <p className="error" id={`${name}-error`}>{errors[name]}</p>
    </div>
  );

  return (
    <form ref={form} className="form" onSubmit={submit} noValidate>
      {field('title', 'Name of the meal', (p) => <input {...p} maxLength={140} placeholder="Sunday lunch at the community hall" />)}
      {field('kind', 'Type', (p) => (
        <select {...p} defaultValue="">
          <option value="" disabled>Choose one</option>
          {Object.entries(MEAL_KINDS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      ))}
      {field('organizer', 'Who is running it?', (p) => <input {...p} maxLength={140} placeholder="Temple, group or person" />)}
      {field('description', 'Anything people should know? (optional)', (p) => <textarea {...p} rows={3} maxLength={1000} />)}

      <fieldset className="panel">
        <legend className="visually-hidden">Place</legend>
        {field('address', 'Address', (p) => <textarea {...p} rows={2} maxLength={500} autoComplete="off" value={address} onChange={(e) => { setAddress(e.target.value); setAt(undefined); }} />, 'Include a landmark if it helps.')}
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
                <label className="choice" key={value}><input type="checkbox" name="days" value={value} aria-invalid={i === 0 && Boolean(errors.days)} aria-describedby="days-error" />{label}</label>
              ))}
            </div>
            <p className="error" id="days-error">{errors.days}</p>
          </fieldset>
        )}
        {field('date', repeats === 'once' ? 'Date' : 'Starting from', (p) => <input {...p} type="date" min={today} defaultValue={today} />)}
        <div className="columns">
          {field('start', 'Starts at', (p) => <input {...p} type="time" />)}
          {field('end', 'Ends at (optional)', (p) => <input {...p} type="time" />)}
        </div>
      </fieldset>

      {field('contact', 'Phone number or email', (p) => <input {...p} maxLength={200} autoComplete="off" />, 'Only admins see this, so they can check the details with you.')}
      <label className="check"><input type="checkbox" name="contactPublic" /><span>I run this meal, and I want this contact shown on the public listing.</span></label>
      <div className="field">
        <label className="check" style={{ fontWeight: 400 }}><input type="checkbox" name="confirmed" aria-invalid={Boolean(errors.confirmed)} aria-describedby="confirmed-error" /><span>I confirm this meal is free, open to everyone, and that these details are true.</span></label>
        <p className="error" id="confirmed-error">{errors.confirmed}</p>
      </div>
      <div className="stack">
        <div role="alert">{result && !result.ok && <p className="alert">{result.message}</p>}</div>
        <button className="button" disabled={sending}>{sending ? <>Sending…</> : <><Check size={20} aria-hidden="true" />Send for review</>}</button>
      </div>
    </form>
  );
}
