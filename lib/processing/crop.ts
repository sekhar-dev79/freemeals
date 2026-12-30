import type { Area } from './image';

export type Corner = 'nw' | 'ne' | 'sw' | 'se';
interface Size {
  width: number;
  height: number;
}
const MIN = 10;

/** The starting area: everything, or the largest centred box of the given shape. */
export function fitArea({ width, height }: Size, ratio?: number): Area {
  if (!ratio) return { x: 0, y: 0, width, height };
  const w = Math.min(width, Math.round(height * ratio));
  const h = Math.min(height, Math.round(w / ratio));
  return { x: Math.round((width - w) / 2), y: Math.round((height - h) / 2), width: w, height: h };
}

/** Drags one corner while the opposite corner stays where it is. */
export function resizeArea(from: Area, corner: Corner, dx: number, dy: number, image: Size, ratio?: number): Area {
  const west = corner.endsWith('w');
  const north = corner.startsWith('n');
  const maxWidth = west ? from.x + from.width : image.width - from.x;
  const maxHeight = north ? from.y + from.height : image.height - from.y;
  let width = Math.min(maxWidth, Math.max(Math.min(MIN, maxWidth), from.width + (west ? -dx : dx)));
  let height = Math.min(maxHeight, Math.max(Math.min(MIN, maxHeight), from.height + (north ? -dy : dy)));
  if (ratio) {
    width = Math.min(Math.max(width, height * ratio), maxWidth, maxHeight * ratio);
    height = Math.round(width / ratio);
    width = Math.round(width);
  }
  return { x: west ? from.x + from.width - width : from.x, y: north ? from.y + from.height - height : from.y, width, height };
}
