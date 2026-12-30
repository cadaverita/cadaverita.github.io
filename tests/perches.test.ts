import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ROAMING, SPOTS, cleanPerches, movePerches, rollPerches } from "../src/lib/perches.ts";

const draws = [() => 0, () => 0.5, () => 0.9999, Math.random];

test("a new hunt gives every moth a real place", () => {
  for (const random of draws) assert.ok(cleanPerches(rollPerches(random)));
});
test("starting again moves every moth", () => {
  for (const random of draws) {
    const was = rollPerches();
    const now = movePerches(was, random);
    assert.ok(cleanPerches(now));
    now.forEach((spot, moth) => assert.notEqual(spot, was[moth]));
  }
});
test("damaged places are not used", () => {
  for (const bad of [null, undefined, "x", {}, [], [0, 1, 2], [0, 1, 2, 0, 1, 2, 3], [0, 1, 2, 0, 1, 2, "1"], [0, 1, 2, 0, 1, 2, -1]]) assert.equal(cleanPerches(bad), null);
  assert.deepEqual(cleanPerches([0, 1, 2, 0, 1, 2, 0]), [0, 1, 2, 0, 1, 2, 0]);
});

// a place that is picked but not on the page would leave a hunt that cannot be finished
test("every place a moth can be given is on a page and in the stylesheet, once", () => {
  const files = (dir: string) => readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx")).map((f) => readFileSync(join(dir, f), "utf8"));
  const pages = [...files("src/app/(compendium)"), ...files("src/components/compendium")].join("\n");
  const css = readFileSync("src/app/(compendium)/compendium/compendium.css", "utf8");
  const placed = [...pages.matchAll(/<HiddenMoth moth=\{(\d)\} spot=\{(\d)\} \/>/g)].map(([, moth, spot]) => `${moth}-${spot}`).sort();
  const wanted = ROAMING.flatMap((moth) => Array.from({ length: SPOTS }, (_, spot) => `${moth}-${spot}`)).sort();
  assert.deepEqual(placed, wanted);
  for (const name of wanted) assert.ok(css.includes(`.perch-${name}`), name);
  assert.match(pages, /<HiddenMoth moth=\{0\} \/>/);
  assert.match(pages, /<HiddenMoth moth=\{4\} specimen \/>/);
});
