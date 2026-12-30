'use client';

import { useEffect, useState } from 'react';

/** Progress for work that takes longer than 300 ms, so quick jobs don't flash a bar. */
export function TaskStatus({ running, progress, error, onCancel }: { running: boolean; progress?: number; error?: string; onCancel?: () => void }) {
  return (
    <>
      {running && <Working progress={progress} onCancel={onCancel} />}
      <div role="alert">{error && <p className="alert">{error}</p>}</div>
    </>
  );
}
function Working({ progress, onCancel }: { progress?: number; onCancel?: () => void }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <div className="working" role="status">
      <label>Working{progress ? `, ${Math.round(progress * 100)}% done` : '…'}<progress value={progress || undefined} max={1} /></label>
      {onCancel && <button type="button" className="button quiet" onClick={onCancel}>Cancel</button>}
    </div>
  );
}
