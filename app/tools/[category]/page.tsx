import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ToolCard } from '@/components/tools/ToolCard';
import { pageMetadata } from '@/lib/seo/metadata';
import { CATEGORIES, toolHref, toolsIn } from '@/lib/tools/registry';
import { TOOL_CATEGORIES, type ToolCategory } from '@/lib/tools/types';

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((category) => ({ category }));

export async function generateMetadata({ params }: PageProps<'/tools/[category]'>): Promise<Metadata> {
  const category = (await params).category as ToolCategory;
  const { name, description } = TOOL_CATEGORIES[category] ?? notFound();
  return pageMetadata({ title: `Free ${name === 'PDF' || name === 'Code and maths' ? name : name.toLowerCase()} tools`, description: `${description} Free, with no sign-up, and your files stay on your device.`, path: `/tools/${category}`, image: '/og/tools' });
}

export default async function CategoryPage({ params }: PageProps<'/tools/[category]'>) {
  const category = (await params).category as ToolCategory;
  const { name, description } = TOOL_CATEGORIES[category] ?? notFound();
  return (
    <div className="wrap tools-index">
      <nav aria-label="Breadcrumb" className="crumbs"><Link href="/tools">Free tools</Link></nav>
      <h1>{name}</h1>
      <p>{description}</p>
      <ul className="tool-cards">{toolsIn(category).map((tool) => <li key={tool.id}><ToolCard tool={tool} href={toolHref(tool)} /></li>)}</ul>
    </div>
  );
}
