import type { ReactNode } from 'react';
import { CommandPalette } from '@/components/tools/CommandPalette';
import { toolLinks } from '@/lib/tools/registry';

export default function ToolsLayout({ children }: { children: ReactNode }) {
  return (
    <div data-accent="tools">
      <div className="wrap palette-bar"><CommandPalette tools={toolLinks()} /></div>
      {children}
    </div>
  );
}
