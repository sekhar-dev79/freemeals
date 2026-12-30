import { IMAGE_TOOLS } from './defs/image';
import { PDF_TOOLS } from './defs/pdf';
import { TEXT_TOOLS } from './defs/text';
import { TOOL_CATEGORIES, type Tool, type ToolCategory } from './types';

/**
 * Every tool, defined once. The index, category pages, command palette, home page, related
 * links and sitemap all read this list. To add a tool, see "Add a tool" in the README.
 */
export const TOOLS: Tool[] = [...PDF_TOOLS, ...IMAGE_TOOLS, ...TEXT_TOOLS].map((tool) => ({ ...tool, id: `${tool.category}-${tool.slug}` }));

export const CATEGORIES = (Object.keys(TOOL_CATEGORIES) as ToolCategory[]).filter((category) => TOOLS.some((tool) => tool.category === category));
export const toolsIn = (category: ToolCategory) => TOOLS.filter((tool) => tool.category === category);
export const findTool = (category: string, slug: string) => TOOLS.find((tool) => tool.category === category && tool.slug === slug);
export const toolHref = (tool: Pick<Tool, 'category' | 'slug'>) => `/tools/${tool.category}/${tool.slug}`;

const POPULAR = ['image-compress', 'pdf-merge', 'pdf-from-images', 'pdf-compress', 'image-resize', 'text-counter'];
export const popularTools = () => POPULAR.map((id) => TOOLS.find((tool) => tool.id === id)!);

/** The three tools that share the most search words, with a preference for the same category. */
export function relatedTools(tool: Tool): Tool[] {
  const words = new Set(tool.keywords.flatMap((keyword) => keyword.split(' ')));
  const score = (other: Tool) => (other.category === tool.category ? 3 : 0) + other.keywords.flatMap((keyword) => keyword.split(' ')).filter((word) => words.has(word)).length;
  return TOOLS.filter((other) => other.id !== tool.id).map((other) => [other, score(other)] as const).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([other]) => other);
}

/** The small part of the registry that search needs in the browser. */
export interface ToolLink {
  href: string;
  name: string;
  description: string;
  category: string;
  keywords: string;
}
export const toolLinks = (): ToolLink[] =>
  TOOLS.map((tool) => ({ href: toolHref(tool), name: tool.name, description: tool.description, category: TOOL_CATEGORIES[tool.category].name, keywords: tool.keywords.join(' ') }));
