'use client';

import { useState } from 'react';
import type { Coordinates } from '@/lib/meals/distance';

/** Asks for the device's position, only when called. The result stays in memory on this page. */
export function useLocation(onFound: (at: Coordinates) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function locate() {
    if (!navigator.geolocation) return setError('This browser can’t share your location. Search by city or pincode instead.');
    setBusy(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBusy(false);
        onFound({ latitude: coords.latitude, longitude: coords.longitude });
      },
      (reason) => {
        setBusy(false);
        setError(
          reason.code === reason.PERMISSION_DENIED
            ? 'Location is turned off for this site. You can allow it in your browser settings, or search by city or pincode.'
            : 'We couldn’t find your location. Try again, or search by city or pincode.',
        );
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    );
  }
  return { locate, busy, error };
}
