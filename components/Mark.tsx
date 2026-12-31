export const COMPARTMENTS = {
  food: 'M10.6 35.5h42.8A21.7 21.7 0 0 1 10.6 35.5Z',
  tools: 'M29.5 10.5v18.6H10.5A21.7 21.7 0 0 1 29.5 10.5Z',
  resources: 'M34.5 10.5v18.6h19A21.7 21.7 0 0 0 34.5 10.5Z',
} as const;
export type Section = keyof typeof COMPARTMENTS;

/** The FreeMeals mark: a thali, with one compartment for each section of the site. */
export function Mark({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29.5" fill="var(--surface)" stroke="currentColor" strokeWidth="4" />
      {(Object.entries(COMPARTMENTS) as [Section, string][]).map(([section, path]) => (
        <path key={section} className={`plate-${section}`} d={path} fill={`var(--${section})`} stroke={`var(--${section})`} strokeWidth="2" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
