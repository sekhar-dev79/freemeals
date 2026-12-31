'use client';

import { createContext, Fragment, use, useState, type ReactNode } from 'react';

const ResetContext = createContext<() => void>(() => {});
/** Puts the tool back to how it was when the page opened. */
export const useStartOver = () => use(ResetContext);

export function ToolFrame({ children }: { children: ReactNode }) {
  const [round, setRound] = useState(0);
  return (
    <ResetContext value={() => setRound((n) => n + 1)}>
      <Fragment key={round}>{children}</Fragment>
    </ResetContext>
  );
}
