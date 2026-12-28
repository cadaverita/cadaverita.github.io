// Rune shapes, their places on the ring, and the sigils that join them.
import { families } from "../content/skills.ts";

export type Skill = { name: string; family: number; place: number; angle: number };

// Slots around the circle: one for each skill, and an empty one after each family.
const SLOTS = families.reduce((sum, { skills }) => sum + skills.length + 1, 0);
export const HALF_SLOT = Math.PI / SLOTS;
// The ring's drawing, and the radii of the band where the runes sit and can be tapped.
export const VIEW_BOX = "-46 -26 772 607";
export const BAND = { inner: 163, runes: 189, outer: 219 };
let slot = 2;
export const ring: Skill[] = families.flatMap(({ skills }, f) => {
  const list = skills.map((name, i) => ({ name, family: f + 1, place: i + 1, angle: (slot++ / SLOTS) * Math.PI * 2 - Math.PI / 2 }));
  slot++;
  return list;
});

export function skillNamed(name: string): Skill {
  const skill = ring.find((s) => s.name === name);
  if (!skill) throw new Error(`No rune for the skill "${name}"`);
  return skill;
}

// A stave with branches: the left ones count the family, the right ones the place in it.
export function runePath(skill: Skill): string {
  const branches = (count: number, x: number) => Array.from({ length: count }, (_, i) => `M0 ${-14 + i * 4}l${x} -4`).join("");
  return "M0 -16L0 16" + branches(skill.family, -7) + branches(skill.place, 7);
}

export function point(skill: Skill, radius: number): [number, number] {
  return [360 + Math.cos(skill.angle) * radius, 275 + Math.sin(skill.angle) * radius];
}

// Stands a rune upright on the ring. Rounded so the server and every browser write the same numbers.
export function runeTransform(skill: Skill): string {
  const n = (v: number) => Math.round(v * 100) / 100;
  const [x, y] = point(skill, BAND.runes);
  return `translate(${n(x)} ${n(y)}) rotate(${n((skill.angle * 180) / Math.PI + 90)})`;
}

const SIGIL = 162;
const corners = (names: string[]) => names.map((name) => point(skillNamed(name), SIGIL));

export function sigilPath(names: string[]): string {
  return "M" + corners(names).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
}

export function sigilBox(names: string[]): string {
  const points = corners(names);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const size = Math.max(right - left, bottom - top) * 1.12;
  return [(left + right - size) / 2, (top + bottom - size) / 2, size, size].map((v) => v.toFixed(1)).join(" ");
}

export type NameRow = { lines: string[]; middle: number };

// Half the height one line of a name takes on the ring.
const HALF_LINE = 12;

// Where each skill name sits, by height. Names in `lit` are pushed apart, away from the
// middle of the ring. The focused and hovered names (`peeks`) then take the nearest free
// room, one after the other, so that nothing already showing moves.
export function nameRows(lit: string[], ...peeks: (string | undefined)[]): Record<string, NameRow> {
  const rows: Record<string, NameRow> = {};
  for (const s of ring) {
    const lines = s.name.length > 13 && s.name.includes(" ") ? s.name.split(" ") : [s.name];
    rows[s.name] = { lines, middle: 275 + Math.sin(s.angle) * 272 };
  }
  const half = (name: string) => rows[name].lines.length * HALF_LINE;
  const onRight = (s: Skill) => Math.cos(s.angle) >= 0;
  const shown = ring.filter((s) => lit.includes(s.name));

  for (const right of [true, false]) {
    for (const down of [1, -1]) {
      let edge = -Infinity;
      shown
        .filter((s) => onRight(s) === right && (Math.sin(s.angle) >= 0 ? 1 : -1) === down)
        .sort((a, b) => down * (Math.sin(a.angle) - Math.sin(b.angle)))
        .forEach(({ name }) => {
          const middle = Math.max(rows[name].middle * down, edge + half(name));
          edge = middle + half(name);
          rows[name].middle = middle * down;
        });
    }
  }

  const placed = [...shown];
  for (const peek of peeks) {
    if (!peek || placed.some((s) => s.name === peek)) continue;
    const own = skillNamed(peek);
    const taken = placed.filter((s) => onRight(s) === onRight(own)).map((s) => s.name);
    placed.push(own);
    const natural = rows[peek].middle;
    const room = (name: string) => half(name) + half(peek);
    const free = [natural, ...taken.flatMap((n) => [rows[n].middle - room(n), rows[n].middle + room(n)])]
      .filter((y) => taken.every((n) => Math.abs(rows[n].middle - y) >= room(n) - 1e-6))
      .sort((a, b) => Math.abs(a - natural) - Math.abs(b - natural));
    rows[peek].middle = free[0];
  }
  return rows;
}
