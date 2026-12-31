import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { SITE } from '@/lib/site';
import { TOOLS, findTool } from '@/lib/tools/registry';

export const dynamic = 'force-static';
export const dynamicParams = false;

const COLOURS = { hub: '#18202e', food: '#b8430b', tools: '#1f55c9', resources: '#14714a' };
const SECTIONS: Record<string, { title: string; colour: string }> = {
  food: { title: 'Find free meals near you', colour: COLOURS.food },
  tools: { title: 'Free tools for students', colour: COLOURS.tools },
  resources: { title: 'Free resources for students', colour: COLOURS.resources },
};

export const generateStaticParams = () => [
  { path: [] },
  ...Object.keys(SECTIONS).map((section) => ({ path: [section] })),
  ...TOOLS.map(({ category, slug }) => ({ path: ['tools', category, slug] })),
];

/** The picture shown when a page is shared. Made once, when the site is built. */
export async function GET(_request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const tool = path.length === 3 ? findTool(path[1]!, path[2]!) : undefined;
  const { title, colour } = tool ? { title: tool.name, colour: COLOURS.tools } : (SECTIONS[path[0] ?? ''] ?? { title: SITE.tagline, colour: COLOURS.hub });
  const font = await readFile(join(process.cwd(), 'assets/AnekLatin-Bold.ttf'));
  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: 72, background: colour, color: '#fff', fontFamily: 'Anek' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 52 }}>
          <svg width="92" height="92" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="31" fill="#fff" />
            <path d="M10.6 35.5h42.8A21.7 21.7 0 0 1 10.6 35.5Z" fill="#b8430b" />
            <path d="M29.5 10.5v18.6H10.5A21.7 21.7 0 0 1 29.5 10.5Z" fill="#1f55c9" />
            <path d="M34.5 10.5v18.6h19A21.7 21.7 0 0 0 34.5 10.5Z" fill="#14714a" />
          </svg>
          {SITE.name}
        </div>
        <div style={{ display: 'flex', fontSize: title.length > 40 ? 88 : 116, lineHeight: 1, letterSpacing: -2 }}>{title}</div>
        <div style={{ display: 'flex', fontSize: 38 }}>{tool ? 'Free, in your browser. Your files stay on your device.' : 'freemeals.site'}</div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: 'Anek', data: font, weight: 700 }] },
  );
}
