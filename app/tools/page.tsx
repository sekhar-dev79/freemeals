import { pageMetadata } from '@/lib/seo/metadata';
import { TOOLS, CATEGORIES, toolHref, toolLinks } from '@/lib/tools/registry';
import { ToolCard } from '@/components/tools/ToolCard';
import { TOOL_CATEGORIES } from '@/lib/tools/types';
import { ToolIndex } from './ToolIndex';

export const metadata = pageMetadata({
  title: 'Free tools for students',
  description: `${TOOLS.length} free tools for students: PDF, image, text and more. They run in your browser, so your files stay on your device.`,
  path: '/tools',
  image: '/og/tools',
});

export default function ToolsPage() {
  return (
    <div className="wrap tools-index">
      <h1>Free tools for students</h1>
      <p>No sign-up and nothing to install. The tools run in your browser, so your files stay on your device.</p>
      <ToolIndex
        tools={toolLinks()}
        cards={Object.fromEntries(TOOLS.map((tool) => [toolHref(tool), <ToolCard key={tool.id} tool={tool} href={toolHref(tool)} />]))}
        categories={CATEGORIES.map((category) => ({ slug: category, ...TOOL_CATEGORIES[category] }))}
      />
    </div>
  );
}
