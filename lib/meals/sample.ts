import { addDays, istDate } from './schedule';
import type { Meal } from './types';

/** Made-up listings for local development without a database. Never shown on the live site. */
export function sampleMeals(): Meal[] {
  const today = istDate(Date.now());
  const createdAt = `${today}T00:00:00Z`;
  return [
    { id: 'sample-1', title: 'Community lunch at Kukatpally', kind: 'community_kitchen', description: 'A warm vegetarian meal. Everyone is welcome.', organizer: 'Sample Seva Samithi', address: 'Near KPHB Metro Station, Kukatpally', city: 'Hyderabad', pincode: '500072', latitude: 17.4933, longitude: 78.3996, eventDate: today, startTime: '00:00', endTime: '23:59', days: [0, 1, 2, 3, 4, 5, 6], lastVerifiedAt: createdAt, createdAt, sample: true },
    { id: 'sample-2', title: 'Temple annadhanam', kind: 'annadhanam', organizer: 'Sample Temple Trust', address: 'Temple Road, Himayatnagar', city: 'Hyderabad', latitude: 17.405, longitude: 78.4866, eventDate: addDays(today, 1), startTime: '11:30', endTime: '14:00', lastVerifiedAt: createdAt, createdAt, sample: true },
    { id: 'sample-3', title: 'Weekend food packets', kind: 'distribution', address: 'Jubilee Hills Checkpost', city: 'Hyderabad', latitude: 17.431, longitude: 78.407, eventDate: today, startTime: '18:00', days: [0, 6], createdAt, sample: true },
  ];
}
