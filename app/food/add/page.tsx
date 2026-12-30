import { pageMetadata } from '@/lib/seo/metadata';
import { istDate } from '@/lib/meals/schedule';
import { requestTime } from '@/lib/request-time';
import { AddMealForm } from './AddMealForm';

export const metadata = pageMetadata({
  title: 'Add a free meal',
  description: 'Tell people about an annadhanam, community kitchen or food distribution that is open to everyone.',
  path: '/food/add',
  image: '/og/food',
});

export default async function AddMealPage() {
  const today = istDate(await requestTime());
  return (
    <div className="wrap narrow section stack" style={{ justifyItems: 'stretch' }}>
      <h1>Add a free meal</h1>
      <p>For meals that are free and open to anyone. An admin checks each one before it appears on the site.</p>
      <AddMealForm today={today} />
    </div>
  );
}
