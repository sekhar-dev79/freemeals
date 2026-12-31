import type { ReactNode } from 'react';

export default function ToolsLayout({ children }: { children: ReactNode }) {
  return <div data-accent="tools">{children}</div>;
}
