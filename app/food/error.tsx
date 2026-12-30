'use client';

import Link from 'next/link';

export default function FoodError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="wrap section stack">
      <h1>We can’t load meals right now</h1>
      <p>This is a problem on our side, not your connection. Please try again in a few minutes.</p>
      <div className="button-row">
        <button type="button" className="button" onClick={() => retry()}>Try again</button>
        <Link className="button quiet" href="/">Go to the home page</Link>
      </div>
    </div>
  );
}
