import { pageMetadata } from '@/lib/seo/metadata';
import { SectionHero } from '@/components/SectionHero';
import { formatDate } from '@/lib/meals/schedule';
import { RESOURCES, RESOURCES_CHECKED } from '@/lib/resources/list';
import { ResourceBrowser } from './ResourceBrowser';

export const metadata = pageMetadata({
  title: 'Free resources for students',
  description: 'Free courses, textbooks, software, research papers and scholarships, each linked to its official site.',
  path: '/resources',
  image: '/og/resources',
});

export default function ResourcesPage() {
  return (
    <div data-accent="resources">
      <SectionHero section="resources" title="Free resources" intro={`${RESOURCES.length} places to learn, read, build and get support without paying. Every link goes to the official site.`} />
      <div className="wrap section">
        <ResourceBrowser />
        <p className="muted" style={{ marginTop: '2rem' }}>
          List last checked on {formatDate(RESOURCES_CHECKED)}. We don’t run these sites or earn anything from them, and what they offer can change.
        </p>
      </div>
    </div>
  );
}
