// The About map: where the cells are and what each block of the picture is colored.
// Pure: the same scene always gives the same picture.

// Map coordinates. The labels and buttons cover 620 by 610, and the picture reaches
// further right and down, so the last nerve can touch the text box.
export const MAP = { width: 620, height: 610, paintWidth: 650, paintHeight: 668 };
export const SOMA: [number, number] = [310, 296];
export type CellName = "Now" | "Open to" | "Ask me about" | "Education" | "Recognition" | "Certifications" | "Skills" | "Contact";
export const CELLS: { name: CellName; at: [number, number] }[] = [
  { name: "Now", at: [128, 112] },
  { name: "Open to", at: [318, 60] },
  { name: "Ask me about", at: [498, 118] },
  { name: "Education", at: [532, 296] },
  { name: "Recognition", at: [492, 462] },
  { name: "Certifications", at: [314, 530] },
  { name: "Skills", at: [122, 470] },
  { name: "Contact", at: [80, 290] },
];

export const NERVE_INKS: [number, number, number, number][] = [
  [0, 0, 0, 0],
  [36, 5, 10, 255],
  [74, 11, 18, 255],
  [110, 13, 24, 255],
  [138, 20, 32, 255],
  [196, 32, 47, 255],
  [255, 58, 75, 255],
  [255, 208, 208, 255],
  [2, 0, 0, 255],
];

const MOTH = [".....#...", "....##...", "......#..", "####...#.", "######..#", ".##o###.#", ".######.#", "..#####.#", "...####.#", "..#####.#", "..##o##.#", "...###..#", "....#...#", "........#"];
const DIG = [
  ["###", "#.#", "#.#", "#.#", "###"],
  [".#.", "##.", ".#.", ".#.", "###"],
];

export type Scene = {
  width: number; // in blocks
  height: number;
  scale: number; // blocks for each map unit
  time: number; // seconds of movement so far
  open: number; // index in CELLS, or -1 for the center
  hover: number | null;
  firedAt: number; // when the open cell was chosen, negative if it was open from the start
  still: boolean;
  block?: number; // screen pixels for each block: 3 on phones, which also draws a smaller center
  below?: boolean; // the text box is under the map, not beside it
};

type Point = [number, number];

// A fixed sequence, so the nerves have the same shape on every visit.
function cells() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return CELLS.map(({ at }) => {
    // the numbers the first drawing spent on each cell's outline
    for (let i = 0; i < 28; i++) rnd();
    const away = Math.atan2(at[1] - SOMA[1], at[0] - SOMA[0]);
    return {
      phase: rnd() * 6,
      bend: (rnd() < 0.5 ? -1 : 1) * (26 + rnd() * 26),
      twigs: [0.22, 0.36, 0.5, 0.64, 0.78].map((t, k) => ({ t, side: k % 2 ? 1 : -1, angle: 0.6 + rnd() * 0.7, length: 24 + rnd() * 34, bend: rnd() * 14 - 7 })),
      ends: [-1, -0.35, 0.35, 1].map((o) => ({ angle: away + o + rnd() * 0.3, length: 28 + rnd() * 26, bend: rnd() * 16 - 8 })),
    };
  });
}
const SHAPES = cells();

// Where the eight cells have drifted to, snapped to whole blocks when a scale is given.
export function cellsAt(time: number, scale = 0): Point[] {
  return CELLS.map(({ at }, i) => {
    const { phase } = SHAPES[i];
    const p: Point = [at[0] + Math.sin(time * 0.55 + phase) * 5, at[1] + Math.cos(time * 0.43 + phase * 2) * 5];
    return scale ? [Math.round(p[0] * scale) / scale, Math.round(p[1] * scale) / scale] : p;
  });
}

function bezier(p: Point[], t: number): Point {
  const u = 1 - t;
  const axis = (k: 0 | 1) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k];
  return [axis(0), axis(1)];
}

function direction(p: Point[], t: number): number {
  const a = bezier(p, Math.max(0, t - 0.02));
  const b = bezier(p, Math.min(1, t + 0.02));
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
}

// The curve from the center to one cell, slowly swaying.
function nerve(at: Point, i: number, time: number): Point[] {
  const { phase, bend } = SHAPES[i];
  const dx = at[0] - SOMA[0];
  const dy = at[1] - SOMA[1];
  const length = Math.hypot(dx, dy);
  const [nx, ny] = [-dy / length, dx / length];
  const sway = Math.sin(phase + time * 0.5) * 6;
  return [
    SOMA,
    [SOMA[0] + dx * 0.38 + nx * (bend + sway), SOMA[1] + dy * 0.38 + ny * (bend + sway)],
    [SOMA[0] + dx * 0.68 - nx * (bend * 0.7 + sway), SOMA[1] + dy * 0.68 - ny * (bend * 0.7 + sway)],
    at,
  ];
}

export type Spark = { cell: number; back: boolean; along: number; bit: number; fast: boolean };

// A number from 0 to 1 that looks random and never changes.
function noise(a: number, b: number): number {
  let x = Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// The 0s and 1s on their way. Five wander, and all five rush to a cell when it is chosen.
export function sparksAt({ time, open, firedAt, still }: Scene): Spark[] {
  if (still) return [];
  return [0, 1, 2, 3, 4].flatMap((k): Spark[] => {
    if (open >= 0 && firedAt >= 0) {
      const rush = (time - firedAt - k * 0.06) * 2.2;
      if (rush <= 1) return rush < 0 ? [] : [{ cell: open, back: false, along: rush, bit: k % 2, fast: true }];
    }
    // each one sets out once in every 4.8 seconds, after a pause of its own
    const local = time + k * 0.97;
    const turn = Math.floor(local / 4.8);
    const along = (local - turn * 4.8 - noise(k, turn * 4) * 2.4) * 0.42;
    if (along < 0 || along > 1) return [];
    const cell = Math.floor(noise(k, turn * 4 + 1) * CELLS.length);
    return [{ cell, back: noise(k, turn * 4 + 2) < 0.5, along, bit: noise(k, turn * 4 + 3) < 0.5 ? 1 : 0, fast: false }];
  });
}

// A star of soft points: how far the edge of a cell is from its middle at one angle.
function spike(angle: number, points: number, low: number, high: number, turn: number): number {
  const f = ((((angle / (Math.PI * 2)) * points + turn) % points) + points) % points;
  const i = Math.floor(f);
  const v = 1 - Math.abs(f - i - 0.5) * 2;
  return low + (high - low) * (0.55 + 0.45 * Math.abs(Math.sin(i * 7.3 + turn * 5))) * Math.pow(v, 1.4);
}

// One color number per block, row by row. The numbers index NERVE_INKS.
export function paint(scene: Scene): Uint8Array {
  const { width, height, scale, open, hover, firedAt, still, block = 4, below = false } = scene;
  const time = still ? 0 : scene.time;
  const blocks = new Uint8Array(width * height);
  const dot = (x: number, y: number, ink: number) => {
    const [i, j] = [Math.round(x), Math.round(y)];
    if (i >= 0 && j >= 0 && i < width && j < height) blocks[j * width + i] = ink;
  };
  // from here on, map coordinates
  const line = (a: Point, b: Point, ink: number) => {
    const [x0, y0, x1, y1] = [a[0] * scale, a[1] * scale, b[0] * scale, b[1] * scale];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, ink);
  };
  // a bent twig that forks at its bend
  const twig = (from: Point, angle: number, length: number, bend: number, ink: number) => {
    const end: Point = [from[0] + Math.cos(angle) * length, from[1] + Math.sin(angle) * length];
    const mid: Point = [(from[0] + end[0]) / 2 - Math.sin(angle) * bend, (from[1] + end[1]) / 2 + Math.cos(angle) * bend];
    line(from, mid, ink);
    line(mid, end, ink);
    for (const k of [0.8, -0.7]) line(mid, [mid[0] + Math.cos(angle + k) * length * 0.42, mid[1] + Math.sin(angle + k) * length * 0.42], ink);
  };
  // from here on, blocks
  const disc = (x: number, y: number, radius: number) => {
    for (let j = -Math.ceil(radius); j <= radius; j++)
      for (let i = -Math.ceil(radius); i <= radius; i++) if (Math.hypot(i, j) <= radius) dot(x + i, y + j, 8);
  };
  const body = (cx: number, cy: number, points: number, low: number, high: number, turn: number, fill: number, edge: number) => {
    const [x, y, r] = [Math.round(cx), Math.round(cy), Math.ceil(high) + 1];
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j);
        const reach = spike(Math.atan2(j, i), points, low, high, turn);
        if (d <= reach) dot(x + i, y + j, d > reach - 1.3 || (i + j > 2 && (i + j + 99) % 2 === 0) ? edge : fill);
      }
  };

  const at = cellsAt(time, scale);
  const curves = at.map((p, i) => nerve(p, i, time));

  SHAPES.forEach(({ twigs, ends }, i) => {
    const lit = i === open;
    for (const k of twigs) {
      const angle = direction(curves[i], k.t) + k.side * (k.angle + Math.sin(time * 0.7 + k.length) * 0.12);
      twig(bezier(curves[i], k.t), angle, k.length, k.bend, lit ? 4 : 2);
    }
    for (const e of ends) twig(at[i], e.angle + Math.sin(time * 0.6 + e.length) * 0.1, e.length * 1.15, e.bend, lit ? 4 : 1);
  });

  // the nerves themselves, thick at the center, checkered and lit from the upper left
  curves.forEach((curve, i) => {
    const lit = i === open;
    for (let q = 0; q <= 110; q++) {
      const u = q / 110;
      const p = bezier(curve, u);
      const [x, y] = [p[0] * scale, p[1] * scale];
      const r = Math.max(0.7, (2.6 + 11 * Math.pow(1 - u, 2)) * scale);
      for (let j = -Math.ceil(r); j <= r; j++)
        for (let e = -Math.ceil(r); e <= r; e++) {
          if (Math.hypot(e, j) > r) continue;
          const [px, py] = [Math.round(x + e), Math.round(y + j)];
          const light = e + j < -r * 0.35;
          const check = (px + py) % 2 === 0;
          dot(px, py, lit ? (light ? 6 : check ? 5 : 4) : light ? (check ? 4 : 3) : check ? 3 : 2);
        }
    }
  });

  // the thin nerve that grows from the open cell to the text
  const from = open < 0 ? SOMA : at[open];
  const to: Point = below ? [310, MAP.height + 24 / (scale * block)] : [646, 88];
  const text: Point[] = below
    ? [from, [from[0] + 40, from[1] + (to[1] - from[1]) * 0.5], [to[0], to[1] - 60], to]
    : [from, [from[0] + (to[0] - from[0]) * 0.5, from[1] - 30], [to[0] - 90, to[1] + 10], to];
  const way = below && WAYS[open < 0 ? "center" : CELLS[open].name];
  const route = way && [from, ...way.slice(0, -1), [way[way.length - 1][0], to[1]] as Point];
  const along = (t: number) => (route ? through(route, t) : bezier(text, t));
  const grown = still ? 1 : Math.max(0, Math.min(1, (time - firedAt - 0.3) / 0.5));
  let last = along(0);
  for (let i = 1; i <= 60 * grown; i++) {
    const next = along(i / 60);
    line(last, next, 6);
    last = next;
  }

  at.forEach(([mx, my], i) => {
    const lit = i === open;
    const hot = hover === i;
    const [x, y] = [mx * scale, my * scale];
    body(x, y, 7, 4.4, 8.4, SHAPES[i].phase, lit || hot ? 6 : 5, lit || hot ? 5 : 4);
    for (let j = -2; j <= 2; j++)
      for (let e = -2; e <= 2; e++) if (Math.abs(e) + Math.abs(j) < 4) dot(Math.round(x) + e, Math.round(y) + j, 8);
    dot(x, y, lit ? 7 : 6);
  });

  // the center, beating, with its moth
  const small = block === 3;
  const beat = Math.sin(time * 2.4) > 0.82 ? 1 : 0;
  const on = open < 0;
  const hot = hover === -1;
  const [sx, sy] = [SOMA[0] * scale, SOMA[1] * scale];
  body(sx, sy, 9, (small ? 10.5 : 12.5) + beat, (small ? 14 : 18) + beat, 0.4, on ? 6 : hot ? 5 : 4, on ? 5 : hot ? 4 : 3);
  const [cx, cy] = [Math.round(sx), Math.round(sy)];
  disc(cx, cy, small ? 9.4 : 10.6);
  const flap = !still && Math.floor(time * 10) % 37 < 2;
  MOTH.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch !== "#") return;
      const e = flap && i < 7 ? Math.round(8 - (8 - i) * 0.7) : i;
      for (const q of [e, 16 - e]) dot(cx - 8 + q, cy - 7 + j, on || hot ? 6 : 5);
    }),
  );

  for (const spark of sparksAt(scene)) {
    const p = bezier(curves[spark.cell], spark.back ? 1 - spark.along : spark.along);
    const [x, y] = [Math.round(p[0] * scale) - 1, Math.round(p[1] * scale) - 2];
    for (let j = -1; j < 6; j++) for (let i = -1; i < 4; i++) dot(x + i, y + j, 8);
    DIG[spark.bit].forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch === "#") dot(x + i, y + j, spark.fast ? 7 : 6);
      }),
    );
  }
  return blocks;
}

// The way to a text box under the map keeps to the gaps between the cells and their labels, so
// that no closed cell looks chosen. The last point is on the box's edge, whose height is not known here.
const GAP: Point[] = [[205, 460], [187, 543], [172, 0]]; // between Skills and Certifications
const EDGE: Point[] = [[631, 310], [629, 500], [590, 0]]; // outside Education and Recognition
const WAYS: Partial<Record<CellName | "center", Point[]>> = {
  center: GAP,
  Now: [[190, 290], ...GAP],
  "Open to": [[216, 150], [198, 300], ...GAP],
  Contact: [[165, 385], ...GAP],
  Skills: [[140, 560], [172, 0]],
  Education: EDGE,
  "Ask me about": EDGE,
  Recognition: [[500, 560], [470, 0]],
};

// A smooth line through all the points.
function through(points: Point[], t: number): Point {
  const last = points.length - 1;
  const i = Math.min(last - 1, Math.floor(t * last));
  const u = t * last - i;
  const p = (k: number) => points[Math.max(0, Math.min(last, k))];
  const axis = (k: 0 | 1) => {
    const [a, b, c, d] = [p(i - 1)[k], p(i)[k], p(i + 1)[k], p(i + 2)[k]];
    return b + (u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))) / 2;
  };
  return [axis(0), axis(1)];
}
