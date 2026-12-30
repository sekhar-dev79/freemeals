import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="wrap section stack">
      <h1>We can’t find that page</h1>
      <p>The link may be old, or the meal may have been removed.</p>
      <div className="button-row">
        <Link className="button" href="/food">Browse meals</Link>
        <Link className="button quiet" href="/">Go to the home page</Link>
      </div>
    </div>
  );
}
