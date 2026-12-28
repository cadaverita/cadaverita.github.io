import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { families } from "../src/content/skills.ts";
import { BAND, HALF_SLOT, VIEW_BOX, nameRows, point, ring, runePath, sigilBox, sigilPath, skillNamed } from "../src/lib/runes.ts";
import { projects } from "../src/content/projects.ts";
import { SEAL } from "../src/lib/seal.ts";

test("Python is family 1, place 4", () => assert.equal(runePath(skillNamed("Python")),
  "M0 -16L0 16M0 -14l-7 -4M0 -14l7 -4M0 -10l7 -4M0 -6l7 -4M0 -2l7 -4"));
test("no two runes look the same", () => assert.equal(new Set(ring.map(runePath)).size, ring.length));
test("a sigil is closed and visits every skill once", () => {
  const d = sigilPath(["C", "OpenGL", "Memory management"]);
  assert.match(d, /^M.*Z$/); assert.equal(d.split("L").length, 3);
});
test("chapter V's runes spell the word", () => assert.equal(SEAL.map(s => s[0]).join(""), "PARAGON"));
test("an unknown skill is an error, not a blank rune", () => assert.throws(() => skillNamed("Fortran"), /Fortran/));

test("the ring starts at slot 2, with one empty slot after each family and no other", () => {
  const slotCount = families.flatMap((f) => f.skills).length + families.length;
  assert.ok(Math.abs(HALF_SLOT - Math.PI / slotCount) < 1e-12);
  const slots = ring.map((s) => Math.round(((s.angle + Math.PI / 2) / (Math.PI * 2)) * slotCount));
  const expected: number[] = [];
  let slot = 2;
  for (const f of families) { for (let i = 0; i < f.skills.length; i++) expected.push(slot++); slot++; }
  assert.deepEqual(slots, expected);
});
test("points are measured from the middle of the ring", () => {
  const [x, y] = point(skillNamed("C"), 162);
  assert.ok(Math.abs(Math.hypot(x - 360, y - 275) - 162) < 1e-9);
});
test("a sigil's box is square and holds every corner", () => {
  for (const p of projects) {
    const [x, y, w, h] = sigilBox(p.skills).split(" ").map(Number);
    assert.equal(w, h);
    for (const name of p.skills) {
      const [px, py] = point(skillNamed(name), 162);
      assert.ok(px >= x && px <= x + w && py >= y && py <= y + h, `${p.title}: ${name}`);
    }
  }
});

// Names on the same side of the ring share a column, so their lines must not meet.
function collisions(names: string[], rows: ReturnType<typeof nameRows>) {
  const found: string[] = [];
  for (const a of names) for (const b of names) {
    const [s, t] = [skillNamed(a), skillNamed(b)];
    if (a < b && Math.cos(s.angle) >= 0 === Math.cos(t.angle) >= 0 &&
      Math.abs(rows[a].middle - rows[b].middle) < 12 * (rows[a].lines.length + rows[b].lines.length) - 1e-6) found.push(`${a} / ${b}`);
  }
  return found;
}
test("names shown together never overlap, even with one more hovered", () => {
  const sets = [...projects.map((p) => p.skills), ...ring.map((s) => [s.name]), ring.map((s) => s.name)];
  for (const set of sets) {
    assert.deepEqual(collisions(set, nameRows(set)), []);
    for (const { name } of ring) {
      const shown = [...new Set([...set, name])];
      assert.deepEqual(collisions(shown, nameRows(set, name)), [], `hovering ${name}`);
    }
  }
});
test("a focused name and a hovered one never overlap each other or the lit ones", () => {
  for (const set of [[], ...projects.map((p) => p.skills)])
    for (const { name: focused } of ring)
      for (const { name: hovered } of ring) {
        const shown = [...new Set([...set, focused, hovered])];
        assert.deepEqual(collisions(shown, nameRows(set, focused, hovered)), [], `focus ${focused}, hover ${hovered}`);
      }
});

// Upright squares do not fit around a ring, so the rule is a circle 24 pixels across.
test("on a 375 pixel phone every rune's tap area holds a 24 pixel circle", () => {
  const css = readFileSync("src/app/(compendium)/compendium/compendium.css", "utf8");
  const padding = Number(css.match(/\.page\{padding:\d+px (\d+)px/)?.[1]);
  const percent = Number(css.match(/#rg\{width:([\d.]+)%;margin/)?.[1]);
  const scale = ((375 - 2 * padding) * (percent / 100)) / Number(VIEW_BOX.split(" ")[2]);
  for (const skill of ring) {
    const [x, y] = point(skill, BAND.runes);
    const distance = Math.hypot(x - 360, y - 275);
    // to the inner and outer arcs, and to the two straight sides
    const room = [distance - BAND.inner, BAND.outer - distance];
    for (const side of [skill.angle - HALF_SLOT, skill.angle + HALF_SLOT])
      room.push(Math.abs((x - 360) * Math.sin(side) - (y - 275) * Math.cos(side)));
    assert.ok(Math.min(...room) * scale >= 12, `${skill.name}: ${(Math.min(...room) * scale * 2).toFixed(1)}px`);
  }
});
test("hovering a name does not move the lit ones", () => {
  const lit = projects[1].skills;
  const before = nameRows(lit);
  const after = nameRows(lit, "Cryptography");
  for (const name of lit) assert.equal(after[name].middle, before[name].middle);
});
