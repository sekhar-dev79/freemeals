import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ToolShell } from '@/components/tools/ToolShell';
import { TOOLS, findTool, toolHref } from '@/lib/tools/registry';

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map(({ category, slug }) => ({ category, tool: slug }));

async function toolFrom(params: PageProps<'/tools/[category]/[tool]'>['params']) {
  const { category, tool } = await params;
  return findTool(category, tool) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<'/tools/[category]/[tool]'>): Promise<Metadata> {
  const tool = await toolFrom(params);
  return { title: `${tool.name}, free in your browser`, description: tool.description, alternates: { canonical: toolHref(tool) } };
}

export default async function ToolPage({ params }: PageProps<'/tools/[category]/[tool]'>) {
  return <ToolShell tool={await toolFrom(params)} />;
}
