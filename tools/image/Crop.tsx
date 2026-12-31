'use client';

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { NumberField, SelectField } from '@/components/tools/fields';
import { FileDropzone, IMAGE_FILE } from '@/components/tools/FileDropzone';
import { ResultPanel } from '@/components/tools/ResultPanel';
import { TaskStatus } from '@/components/tools/TaskStatus';
import { CANT_OPEN, sameFormat, useImage } from '@/components/tools/useImage';
import { useTask } from '@/components/tools/useTask';
import { fitArea, resizeArea, type Corner } from '@/lib/processing/crop';
import { baseName, type OutputFile } from '@/lib/processing/files';
import { IMAGE_FORMATS, type Area } from '@/lib/processing/image';
import { imageWorker } from '@/lib/processing/workers';

const SHAPES = { free: 'Any shape', '1:1': 'Square (1:1)', '7:9': 'Passport (7:9)', '4:3': 'Photo (4:3)', '3:4': 'Tall photo (3:4)', '16:9': 'Wide (16:9)' };
const ratioOf = (shape: keyof typeof SHAPES) => {
  const [w, h] = shape.split(':').map(Number);
  return w && h ? w / h : undefined;
};

export default function Crop() {
  const [file, setFile] = useState<File>();
  const { image, failed } = useImage(file);
  const [chosen, setChosen] = useState<Area>();
  const [shape, setShape] = useState<keyof typeof SHAPES>('free');
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; area: Area; corner?: Corner }>(undefined);
  const task = useTask<OutputFile>();
  if (!file || failed)
    return <>{failed && <p className="alert" role="alert">{CANT_OPEN}</p>}<FileDropzone kind={IMAGE_FILE} maxMb={50} onFiles={([first]) => setFile(first)} /></>;
  if (!image) return <TaskStatus running />;

  const ratio = ratioOf(shape);
  const area = chosen ?? fitArea(image, ratio);
  const set = (next: Area) => { task.clear(); setChosen(next); };
  const keepInside = (next: Area): Area => ({ ...next, x: Math.min(Math.max(0, next.x), image.width - next.width), y: Math.min(Math.max(0, next.y), image.height - next.height) });

  function start(event: PointerEvent, corner?: Corner) {
    event.stopPropagation();
    stage.current!.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, area, corner };
  }
  function moveTo(event: PointerEvent) {
    if (!drag.current) return;
    const scale = image!.width / stage.current!.clientWidth;
    const [dx, dy] = [Math.round((event.clientX - drag.current.x) * scale), Math.round((event.clientY - drag.current.y) * scale)];
    const from = drag.current.area;
    set(drag.current.corner ? resizeArea(from, drag.current.corner, dx, dy, image!, ratio) : keepInside({ ...from, x: from.x + dx, y: from.y + dy }));
  }
  function onKey(event: KeyboardEvent) {
    const by = event.shiftKey ? 50 : 10;
    const step = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[event.key];
    if (!step) return;
    event.preventDefault();
    set(keepInside({ ...area, x: area.x + step[0]!, y: area.y + step[1]! }));
  }
  function type(key: keyof Area, value: string) {
    const number = Math.max(key === 'x' || key === 'y' ? 0 : 1, Math.round(Number(value) || 0));
    const next = { ...area, [key]: number };
    if (ratio && key === 'width') next.height = Math.round(number / ratio);
    if (ratio && key === 'height') next.width = Math.round(number * ratio);
    if (next.width <= image!.width && next.height <= image!.height) set(keepInside(next));
  }
  const crop = () =>
    task.run(async (options) => {
      const format = sameFormat(file);
      const { blob } = await imageWorker('process', { file, format, quality: 92, crop: area }, options);
      return { name: `${baseName(file.name)}-cropped.${IMAGE_FORMATS[format].extension}`, blob };
    });
  const percent = (value: number, of: number) => `${(value / of) * 100}%`;
  return (
    <>
      <div>
        <div className="crop-stage" ref={stage} onPointerMove={moveTo} onPointerUp={() => (drag.current = undefined)} onPointerCancel={() => (drag.current = undefined)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a file on this device */}
          <img src={image.url} alt="Your picture" draggable={false} />
          <div
            className="crop-box" role="group" tabIndex={0} onPointerDown={(event) => start(event)} onKeyDown={onKey}
            aria-label={`Area to keep: ${area.width} by ${area.height} pixels, ${area.x} from the left and ${area.y} from the top. Move it with the arrow keys.`}
            style={{ left: percent(area.x, image.width), top: percent(area.y, image.height), width: percent(area.width, image.width), height: percent(area.height, image.height) }}
          >
            {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
              <i key={corner} onPointerDown={(event) => start(event, corner)} style={{ cursor: `${corner}-resize`, [corner[0] === 'n' ? 'top' : 'bottom']: 0, [corner[1] === 'w' ? 'left' : 'right']: 0, transform: `translate(${corner[1] === 'w' ? 0 : '1.75rem'}, ${corner[0] === 'n' ? 0 : '1.75rem'})` }} />
            ))}
          </div>
        </div>
      </div>
      <div className="controls">
        <SelectField label="Shape" value={shape} onChange={(next) => { setShape(next); set(fitArea(image, ratioOf(next))); }} options={SHAPES} />
        <NumberField label="Width" value={String(area.width)} onChange={(value) => type('width', value)} min={1} max={image.width} step={1} />
        <NumberField label="Height" value={String(area.height)} onChange={(value) => type('height', value)} min={1} max={image.height} step={1} />
        <NumberField label="From left" value={String(area.x)} onChange={(value) => type('x', value)} min={0} max={image.width - area.width} step={1} />
        <NumberField label="From top" value={String(area.y)} onChange={(value) => type('y', value)} min={0} max={image.height - area.height} step={1} />
      </div>
      {!task.result && <div><button type="button" className="button" onClick={crop} disabled={task.running}>Crop picture</button></div>}
      <TaskStatus {...task} onCancel={task.clear} />
      {task.result && <ResultPanel files={[task.result]} />}
    </>
  );
}
