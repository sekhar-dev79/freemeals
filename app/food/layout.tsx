import type { ReactNode } from 'react';

export default function FoodLayout({ children }: { children: ReactNode }) {
  return <div data-accent="food">{children}</div>;
}
