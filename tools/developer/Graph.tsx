'use client';

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Download, Minus, Plus, X } from 'lucide-react';
import { useRef, useState, type PointerEvent } from 'react';
import { StartOver, TextField } from '@/components/tools/fields';
import { friendlyMessage } from '@/lib/processing/errors';
import { saveFile } from '@/lib/processing/files';
import { compile } from '@/lib/processing/math';
import { curve, pan, ticks, zoom, type View } from '@/lib/processing/plot';

const [W, H] = [800, 500];
const START: View = { x: [-10, 10], y: [-6.25, 6.25] };
// Each line also has its own dash pattern, so colour is never the only difference.
const LINES = [{ color: '#1f55c9', dash: '' }, { color: '#b8430b', dash: '10 6' }, { color: '#14714a', dash: '3 5' }, { color: '#7a2fa0', dash: '14 5 3 5' }];

export default function Graph() {
  const [formulas, setFormulas] = useState(['x^2 / 4 - 2']);
  const [view, setView] = useState(START);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; view: View }>(undefined);
  const lines = formulas.map((text) => {
    if (!text.trim()) return {};
    try {
      return { path: curve(compile(text.replace(/^\s*(y|f\(x\))\s*=/i, ''), { allowX: true }), view, W, H) };
    } catch (error) {
      return { error: friendlyMessage(error) };
    }
  });
  const px = (x: number) => ((x - view.x[0]) / (view.x[1] - view.x[0])) * W;
  const py = (y: number) => ((view.y[1] - y) / (view.y[1] - view.y[0])) * H;
  const label = (n: number) => (Math.abs(n) >= 1e5 || (n && Math.abs(n) < 1e-3) ? n.toExponential(1) : String(n));

  function move(event: PointerEvent) {
    if (!drag.current) return;
    const box = svg.current!.getBoundingClientRect();
    setView(pan(drag.current.view, -(event.clientX - drag.current.x) / box.width, (event.clientY - drag.current.y) / box.height));
  }
  function savePng() {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      [canvas.width, canvas.height] = [W * 2, H * 2];
      canvas.getContext('2d')!.drawImage(image, 0, 0, W * 2, H * 2);
      canvas.toBlob((blob) => blob && saveFile({ name: 'graph.png', blob }));
    };
    image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg.current!))}`;
  }
  const button = (name: string, icon: typeof Plus, change: (view: View) => View) => {
    const Icon = icon;
    return <button type="button" className="icon-button" aria-label={name} onClick={() => setView(change)}><Icon /></button>;
  };
  return (
    <>
      <ul className="rows graph-rows">
        {formulas.map((text, i) => (
          <li key={i}>
            <svg width="36" height="12" aria-hidden="true"><line x1="0" x2="36" y1="6" y2="6" stroke={LINES[i]!.color} strokeWidth="4" strokeDasharray={LINES[i]!.dash} className="line-key" /></svg>
            <TextField label={`Function ${i + 1}: y =`} value={text} onChange={(next) => setFormulas(formulas.map((other, at) => (at === i ? next : other)))} error={lines[i]!.error} placeholder="sin(x)" />
            <button type="button" className="icon-button" aria-label={`Remove function ${i + 1}`} disabled={formulas.length === 1} onClick={() => setFormulas(formulas.filter((_, at) => at !== i))}><X /></button>
          </li>
        ))}
      </ul>
      {formulas.length < LINES.length && <div><button type="button" className="button quiet" onClick={() => setFormulas([...formulas, ''])}><Plus size={20} aria-hidden="true" />Add function</button></div>}
      <div className="graph-tools" role="group" aria-label="Move and zoom">
        {button('Zoom in', Plus, (v) => zoom(v, 0.5))}{button('Zoom out', Minus, (v) => zoom(v, 2))}
        {button('Move left', ArrowLeft, (v) => pan(v, -0.2, 0))}{button('Move right', ArrowRight, (v) => pan(v, 0.2, 0))}{button('Move up', ArrowUp, (v) => pan(v, 0, 0.2))}{button('Move down', ArrowDown, (v) => pan(v, 0, -0.2))}
        <button type="button" className="button quiet" onClick={() => setView(START)}>Reset view</button>
      </div>
      <svg
        ref={svg} className="graph" viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`Graph of ${formulas.filter(Boolean).join(' and ') || 'nothing yet'}, for x from ${label(Number(view.x[0].toPrecision(4)))} to ${label(Number(view.x[1].toPrecision(4)))}`}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); drag.current = { x: event.clientX, y: event.clientY, view }; }} onPointerMove={move} onPointerUp={() => (drag.current = undefined)} onPointerCancel={() => (drag.current = undefined)}
      >
        <rect width={W} height={H} fill="#fff" />
        {ticks(view.x, 10).map((x) => <g key={`x${x}`}><line x1={px(x)} x2={px(x)} y1={0} y2={H} stroke={x === 0 ? '#18202e' : '#d8dfe9'} strokeWidth={x === 0 ? 2 : 1} /><text x={px(x) + 4} y={Math.min(H - 6, Math.max(16, py(0) + 16))} fontSize="14" fill="#525d70" fontFamily="sans-serif">{label(x)}</text></g>)}
        {ticks(view.y, 7).map((y) => <g key={`y${y}`}><line y1={py(y)} y2={py(y)} x1={0} x2={W} stroke={y === 0 ? '#18202e' : '#d8dfe9'} strokeWidth={y === 0 ? 2 : 1} />{y !== 0 && <text y={py(y) - 4} x={Math.min(W - 44, Math.max(4, px(0) + 4))} fontSize="14" fill="#525d70" fontFamily="sans-serif">{label(y)}</text>}</g>)}
        {lines.map(({ path }, i) => path && <path key={i} d={path} fill="none" stroke={LINES[i]!.color} strokeWidth="3" strokeDasharray={LINES[i]!.dash} strokeLinejoin="round" />)}
      </svg>
      <p className="hint">Try sin(x), 2x + 1, x^3 - 3x, sqrt(x), 1/x or e^x. Angles are in radians. Drag the graph to move it.</p>
      <div className="button-row"><button type="button" className="button" onClick={savePng}><Download size={20} aria-hidden="true" />Download picture</button><StartOver /></div>
    </>
  );
}
