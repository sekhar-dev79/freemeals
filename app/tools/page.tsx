import type { Metadata } from 'next';
import { SectionHero } from '@/components/SectionHero';
import { TOOLS, TOOL_CATEGORIES, type ToolCategory } from '@/lib/tools/registry';

export const metadata: Metadata = {
  title: 'Free tools for students',
  description: 'Free PDF, image and text tools for students that run in your browser. Being built now.',
  alternates: { canonical: '/tools' },
};

export default function ToolsPage() {
  return (
    <div data-accent="tools">
      <SectionHero title="Free tools for students" intro="We are building these now, so none of them are ready to use yet. They will run in your browser, so your files stay on your device." />
      <div className="wrap section">
        {(Object.keys(TOOL_CATEGORIES) as ToolCategory[]).map((category) => (
          <section className="tool-group" key={category} aria-labelledby={category}>
            <div>
              <h2 id={category}>{TOOL_CATEGORIES[category].name}</h2>
              <p className="muted">{TOOL_CATEGORIES[category].description}</p>
            </div>
            <ul className="tool-list">
              {TOOLS.filter((tool) => tool.category === category).map((tool) => (
                <li key={tool.id}><strong>{tool.name}</strong><span className="muted">{tool.description}</span></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
