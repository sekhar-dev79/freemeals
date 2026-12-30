import { pageMetadata } from '@/lib/seo/metadata';
import Link from 'next/link';

export const metadata = pageMetadata({
  title: 'How meal listings are checked',
  description: 'How free meals get listed on FreeMeals, what “Verified” means, and how to report a mistake.',
  path: '/food/about',
  image: '/og/food',
});

export default function FoodAboutPage() {
  return (
    <div className="wrap section">
      <div className="prose">
        <h1>How meal listings are checked</h1>
        <p>Anyone can suggest a free meal. Nothing appears on the site until an admin has looked at it.</p>
        <h2>What “Verified on” means</h2>
        <p>
          It is the date an admin last reviewed the listing. “Not recently verified” means we have no date on record.
          Either way, plans change, so confirm timings with the organiser before you go.
        </p>
        <h2>Found a mistake?</h2>
        <p>
          Open the meal and choose “Report a problem”. Tell us if the place or time is wrong, the meal has stopped, or the
          listing is a duplicate or misleading. Only admins can see reports.
        </p>
        <h2>What we ask for, and what we don’t</h2>
        <ul>
          <li>Organisers give a contact so we can check details. It stays private unless they ask us to show it.</li>
          <li>We don’t collect anything about the people who come to eat.</li>
          <li>We don’t take payments or collect donations for individuals.</li>
        </ul>
        <div className="button-row">
          <Link className="button" href="/food">Browse meals</Link>
          <Link className="button quiet" href="/food/add">Add a meal</Link>
        </div>
      </div>
    </div>
  );
}
