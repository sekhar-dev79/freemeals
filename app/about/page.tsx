import Link from 'next/link';
import { pageMetadata } from '@/lib/seo/metadata';
import { TOOLS } from '@/lib/tools/registry';

export const metadata = pageMetadata({
  title: 'About',
  description: 'Why FreeMeals exists, and how free meal listings are shared and checked.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="wrap section">
      <div className="prose">
        <h1>About FreeMeals</h1>
        <p>
          Some of the most useful things in life are already free, but they are hard to find. FreeMeals puts three kinds of
          them in one place.
        </p>
        <ul>
          <li><Link className="text-link" href="/food">Free meals</Link>: annadhanams, community kitchens and food distributions that anyone can join.</li>
          <li><Link className="text-link" href="/tools">Free tools</Link>: {TOOLS.length} everyday tools for students that work inside your browser.</li>
          <li><Link className="text-link" href="/resources">Free resources</Link>: courses, textbooks, software and scholarships, linked to their official sites.</li>
        </ul>
        <h2>How meal listings are checked</h2>
        <p>
          Anyone can suggest a meal, and an admin reviews each one before it appears. The date of the last check is on every
          listing. Details still change, so confirm with the organiser before you go. <Link className="text-link" href="/food/about">More about how checking works</Link>.
        </p>
        <h2>Share with care</h2>
        <p>
          Please keep the same spirit of care that makes these meals possible. Share only information you know is genuine,
          accurate and public. A wrong place or time can waste someone’s journey when they are looking for food.
        </p>
        <h2>What we don’t do</h2>
        <p>
          We don’t show adverts, track visitors, take payments or upload the files you use in the tools. The{' '}
          <Link className="text-link" href="/privacy">privacy page</Link> explains exactly what is stored.
        </p>
        <h2>Get in touch</h2>
        <p>Found a mistake, or know something we should add? <Link className="text-link" href="/contact">Send us a message</Link>.</p>
      </div>
    </div>
  );
}
