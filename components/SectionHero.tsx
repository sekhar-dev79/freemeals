import type { ReactNode } from 'react';

export function SectionHero({ title, intro, children }: { title: string; intro: ReactNode; children?: ReactNode }) {
  return (
    <div className="section-hero">
      <div className="wrap">
        <h1>{title}</h1>
        <p>{intro}</p>
        {children && <div className="button-row">{children}</div>}
      </div>
    </div>
  );
}
