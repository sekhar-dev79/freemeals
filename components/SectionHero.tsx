import type { ReactNode } from 'react';
import { COMPARTMENTS, type Section } from './Mark';

/** The part of the plate each section owns, cropped close. */
const VIEW: Record<Section, string> = { food: '9 34 46 25', tools: '9 9 22 22', resources: '33 9 22 22' };

export function SectionHero({ section, title, intro, children }: { section: Section; title: string; intro: ReactNode; children?: ReactNode }) {
  return (
    <div className="section-hero">
      <div className="wrap">
        <div>
          <h1>{title}</h1>
          <p>{intro}</p>
          {children}
        </div>
        <svg viewBox={VIEW[section]} className="hero-shape" aria-hidden="true"><path d={COMPARTMENTS[section]} fill="var(--accent)" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
}
