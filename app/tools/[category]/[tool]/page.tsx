import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ToolShell } from '@/components/tools/ToolShell';
import { JsonLd, toolData } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { TOOLS, findTool, toolHref } from '@/lib/tools/registry';

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map(({ category, slug }) => ({ category, tool: slug }));

async function toolFrom(params: PageProps<'/tools/[category]/[tool]'>['params']) {
  const { category, tool } = await params;
  return findTool(category, tool) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<'/tools/[category]/[tool]'>): Promise<Metadata> {
  const tool = await toolFrom(params);
  return pageMetadata({ title: `${tool.name}, free in your browser`, description: tool.description, path: toolHref(tool), image: `/og${toolHref(tool)}` });
}

export default async function ToolPage({ params }: PageProps<'/tools/[category]/[tool]'>) {
  const tool = await toolFrom(params);
  return <><JsonLd data={toolData(tool)} /><ToolShell tool={tool} /></>;
}
