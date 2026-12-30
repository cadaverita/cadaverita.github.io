import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mirror, runs } from "../src/lib/pixels.ts";
import { HALF, SMALL, isSmallWing, isWing, mothRows, shutRows, smallRows, smallShutRows } from "../src/lib/art.ts";

test("runs joins neighboring blocks", () => assert.equal(runs(["44.4"], "4"), "M0 0h2v1h-2zM3 0h1v1h-1z"));
test("mirror keeps one center column", () => assert.deepEqual(mirror(["12o"]), ["12o21"]));
test("the logo is 15 by 12 and the moth 21 by 24", () => {
  assert.deepEqual([mirror(SMALL)[0].length, SMALL.length], [15, 12]);
  assert.ok(mothRows().length === 24 && mothRows().every(r => r.length === 21));
  assert.equal(HALF.length, 24);
});
test("antennae are never part of a wing", () => { for (let y = 0; y < 4; y++) for (let x = 0; x < 21; x++) assert.equal(isWing(x, y), false); });
test("a letter reads correctly on the right wing and backwards on the left", () => {
  const row = mothRows("P")[11];
  assert.equal(row, [...row].reverse().join(""));
  assert.notDeepEqual(mothRows("P"), mothRows());
});
test("shut wings are narrower than open ones and leave the body out", () => {
  const shut = shutRows();
  assert.ok(shut.length === 24 && shut.every(r => r.length === 21 && r.slice(8, 13) === "....."));
  const widest = (rows: string[]) => Math.max(...rows.map(r => r.replace(/\.+$/, "").length));
  assert.ok(widest(shut) < widest(mothRows()));
});
test("the logo flicks its wings too, and keeps its body and antennae still", () => {
  const shut = smallShutRows();
  assert.ok(shut.length === 12 && shut.every(r => r.length === 15 && r.slice(6, 9) === "..."));
  const widest = (rows: string[]) => Math.max(...rows.map(r => r.replace(/\.+$/, "").length));
  assert.ok(widest(shut) < widest(smallRows()));
  for (const [x, y] of [[3, 0], [4, 1], [5, 2], [7, 5]]) assert.equal(isSmallWing(x, y), false);
});
test("the compendium's tab icon is the logo", () => {
  const icon = readFileSync("src/app/(compendium)/compendium/icon.svg", "utf8");
  const rows = mirror(SMALL);
  assert.ok(icon.includes(`d="${runs(rows, "4")}"`) && icon.includes(`d="${runs(rows, "2")}"`));
});

test("no page's hidden code names the secret", () => {
  const root = "src/app/(compendium)/compendium";
  for (const page of ["", "works/", "diary/", "bestiary/", "about/", "v/"].map(dir => `${root}/${dir}page.tsx`)) {
    const args = [...readFileSync(page, "utf8").matchAll(/hiddenCode\(\s*["']([^"']+)["']\s*\)/g)].map(m => m[1]);
    assert.ok(args.length > 0, `${page}: no hiddenCode("...") file found`);
    for (const file of args) assert.doesNotMatch(readFileSync(`src/${file}`, "utf8"), /paragon/i, `${file}, shown by ${page}`);
  }
});
