import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About',
  description: 'Why FreeMeals exists, and how free meal listings are shared and checked.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="wrap section">
      <div className="prose">
        <h1>About FreeMeals</h1>
        <p>
          FreeMeals is a public community resource for finding genuinely free meals wherever they are available:
          annadhanams, temple meals, NGO distributions, community kitchens and other open meal services. We are adding
          free tools for students alongside it.
        </p>
        <h2>Share with care</h2>
        <p>
          Please keep the same spirit of care that makes these meals possible. Share only information you know is genuine,
          accurate and public. A wrong place or time can waste someone’s journey when they are looking for food.
        </p>
        <h2>Listings can change</h2>
        <p>
          Listings come from the community and an admin reviews each one before it appears, but details can change. If you
          find a mistake, open the meal and choose “Report a problem” so we can correct or remove it.
        </p>
        <p><Link className="text-link" href="/food/about">How meal listings are checked</Link></p>
      </div>
    </div>
  );
}
