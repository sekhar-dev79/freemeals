import Link from 'next/link';
import type { Tool } from '@/lib/tools/types';

export const ToolCard = ({ tool, href }: { tool: Tool; href: string }) => (
  <Link className="tool-card" href={href} data-accent="tools">
    <tool.icon size={24} aria-hidden="true" />
    <span><strong>{tool.name}</strong><span className="muted">{tool.description}</span></span>
  </Link>
);
