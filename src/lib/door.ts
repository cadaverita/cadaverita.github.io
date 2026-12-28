// The moth door: which blocks of the page are eaten, and when. Numbers approved in the demo.
export { readReturn, withTimeout } from "./doorstep.ts";

export type Eater = {
  // `fresh` holds the blocks eaten by this step
  step(seconds: number): { left: number; fresh: number[] };
  isOpen(cell: number): boolean;
  moths(seconds: number): { x: number; y: number; small: boolean; shut: boolean }[];
};

type Page = { width: number; height: number; block: number; from: [number, number] };

export const gridOf = ({ width, height, block }: Omit<Page, "from">) => ({ cols: Math.ceil(width / block), rows: Math.ceil(height / block) });

// always the same for the same place, so a hole keeps its ragged edge
const noise = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export function createEater({ width, height, block, from: [sx, sy], quick }: Page & { quick: boolean }): Eater {
  const { cols, rows } = gridOf({ width, height, block });
  const span = Math.hypot(cols, rows);
  const small = width < 700;
  const eaten = new Uint8Array(cols * rows);
  const isOpen = (cell: number) => eaten[cell] === 1;

  // Each moth has a path of [seconds, x, y] and bites a hole at every stop.
  const paths: [number, number, number][][] = [];
  if (!quick) {
    const [cx, cy] = [width / 2, height / 2];
    const dir = sx < cx ? 1 : -1;
    const reach = width * (small ? 0.3 : 0.13);
    const first: [number, number, number][] = [[0, sx, sy]];
    for (let k = 1; k <= 5; k++)
      first.push([k * 0.42, sx + dir * reach * k * (small ? 0.5 : 1), sy + ((cy - sy) * k) / 6 + (k % 2 ? -1 : 1) * height * 0.05]);
    paths.push(first);

    // the others climb out of one of its holes and spread over the page
    const [, hx, hy] = first[3];
    const others = small ? 4 : 7;
    for (let k = 0; k < others; k++) {
      const angle = (k / others) * Math.PI * 2 + 0.4;
      const start = 1.9 + k * 0.12;
      const [ex, ey] = [cx + Math.cos(angle) * width * 0.46, cy + Math.sin(angle) * height * 0.44];
      const path: [number, number, number][] = [[start, hx, hy]];
      for (let j = 1; j <= 4; j++) {
        const f = j / 4;
        path.push([start + j * 0.5, hx + (ex - hx) * f + (noise(k, j) - 0.5) * 90, hy + (ey - hy) * f + (noise(j, k + 9) - 0.5) * 90]);
      }
      paths.push(path);
    }
  }

  // in blocks, not pixels; a moth bites just after it lands
  const bites = quick
    ? [[0, sx / block, sy / block]]
    : paths.flatMap((path, n) => path.slice(n ? 1 : 0).map(([t, x, y]) => [t + (n ? 0.05 : 0.12), x / block, y / block]));
  const jag = Array.from(eaten, (_, i) => {
    const [x, y] = [i % cols, (i / cols) | 0];
    return (noise(x >> 1, y >> 1) - 0.5) * 3.2 + (noise(x, y) - 0.5) * 1.6;
  });
  const radius = (age: number, seconds: number) =>
    quick
      ? age * age * span * 0.9 + age * 8
      : Math.min(4.6, 1.4 + age * 9) + age * 0.6 + Math.pow(Math.max(0, seconds - 3.9), 2) * span * 0.16;

  return {
    isOpen,
    step(seconds) {
      const holes = bites.filter(([t]) => t <= seconds).map(([t, x, y]) => [x, y, radius(seconds - t, seconds)]);
      const fresh: number[] = [];
      let left = 0;
      for (let i = 0; i < eaten.length; i++) {
        if (eaten[i]) continue;
        const [x, y] = [(i % cols) + 0.5, ((i / cols) | 0) + 0.5];
        const hit = holes.some(([hx, hy, r]) => r + jag[i] > 0 && (x - hx) ** 2 + (y - hy) ** 2 < (r + jag[i]) ** 2);
        if (hit) fresh.push(i);
        else left++;
      }
      for (const i of fresh) eaten[i] = 1;
      return { left, fresh };
    },
    moths(seconds) {
      return paths.flatMap((path, n) => {
        if (seconds < path[0][0]) return [];
        const k = path.findLastIndex(([t]) => t <= seconds);
        const [t, x0, y0] = path[k];
        const next = path[k + 1];
        let [x, y] = [x0, y0];
        if (next) {
          // it hops: most of the way quickly, then a rest
          const f = Math.min(1, ((seconds - t) / (next[0] - t)) * 1.7);
          x += (next[1] - x) * f;
          y += (next[2] - y) * f - Math.sin(f * Math.PI) * 16;
        } else y -= Math.pow(Math.max(0, seconds - t - 0.5), 2) * 500; // done: up and away
        return [{ x, y, small: n > 0, shut: Math.floor(seconds / 0.14 + n) % 2 === 1 }];
      });
    },
  };
}

// The way back: which blocks are still open while one hole closes on the moth.
export const CLOSE = 1.1;
export function closing({ width, height, block, from }: Page): (cell: number, seconds: number) => boolean {
  const { cols, rows } = gridOf({ width, height, block });
  const [sx, sy] = [from[0] / block, from[1] / block];
  const far = Math.max(...[[0, 0], [cols, 0], [0, rows], [cols, rows]].map(([x, y]) => Math.hypot(x - sx, y - sy))) + 4;
  return (cell, seconds) => {
    const [x, y] = [cell % cols, (cell / cols) | 0];
    if (seconds >= CLOSE) return false;
    return Math.hypot(x + 0.5 - sx, y + 0.5 - sy) + (noise(x >> 1, y >> 1) - 0.5) * 4 < far * (1 - seconds / CLOSE);
  };
}

// One path around every run of open blocks. Never empty, which browsers would refuse.
export function holesPath(isOpen: (cell: number) => boolean, cols: number, rows: number, block: number): string {
  let path = "M0 0";
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!isOpen(y * cols + x)) continue;
      let end = x + 1;
      while (end < cols && isOpen(y * cols + end)) end++;
      path += `M${x * block} ${y * block}H${end * block}V${(y + 1) * block}H${x * block}Z`;
      x = end;
    }
  }
  return path;
}
