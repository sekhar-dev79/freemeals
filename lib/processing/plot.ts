export interface View {
  x: [number, number];
  y: [number, number];
}

/** Round numbers for grid lines: 1, 2 or 5 times a power of ten. */
export function ticks([from, to]: [number, number], target: number): number[] {
  const rough = (to - from) / target;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? 10 * power;
  const out = [];
  for (let i = Math.ceil(from / step); i * step <= to; i++) out.push(Number((i * step).toPrecision(12)));
  return out;
}

/** An SVG path for the curve. Breaks where the function has no value or jumps, as tan(x) does. */
export function curve(f: (x: number) => number, { x: [x0, x1], y: [y0, y1] }: View, width: number, height: number): string {
  const tall = y1 - y0;
  let path = '';
  let last: number | undefined;
  for (let i = 0; i <= width; i++) {
    const x = x0 + ((x1 - x0) * i) / width;
    const y = f(x);
    const near = Number.isFinite(y) && y > y0 - tall && y < y1 + tall;
    if (!near) { last = undefined; continue; }
    const jump = last !== undefined && Math.abs(y - last) > tall * 0.5 && Math.abs(f(x - (x1 - x0) / width / 2) - (y + last) / 2) > tall * 0.25;
    path += `${last === undefined || jump ? 'M' : 'L'}${i} ${(((y1 - y) / tall) * height).toFixed(2)}`;
    last = y;
  }
  return path;
}

export const zoom = ({ x, y }: View, by: number): View => {
  const scale = ([from, to]: [number, number]): [number, number] => {
    const middle = (from + to) / 2;
    const half = ((to - from) / 2) * by;
    return [middle - half, middle + half];
  };
  return { x: scale(x), y: scale(y) };
};
export const pan = ({ x, y }: View, across: number, up: number): View => {
  const dx = (x[1] - x[0]) * across;
  const dy = (y[1] - y[0]) * up;
  return { x: [x[0] + dx, x[1] + dx], y: [y[0] + dy, y[1] + dy] };
};
