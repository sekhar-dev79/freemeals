import type { Meal } from './types';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export function distanceKm(a: Coordinates, b: Coordinates): number {
  const rad = Math.PI / 180;
  const x = Math.sin(((b.latitude - a.latitude) * rad) / 2);
  const y = Math.sin(((b.longitude - a.longitude) * rad) / 2);
  const q = x * x + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * y * y;
  return 6371 * 2 * Math.atan2(Math.sqrt(q), Math.sqrt(1 - q));
}
export const formatDistance = (km: number) => (km < 1 ? `${Math.round(km * 1000)} m away` : `${km.toFixed(1)} km away`);

export const mapUrl = (meal: Meal) =>
  `https://www.google.com/maps/search/?api=1&query=${meal.latitude},${meal.longitude}`;
export const directionsUrl = (meal: Meal) =>
  `https://www.google.com/maps/dir/?api=1&destination=${meal.latitude},${meal.longitude}`;
