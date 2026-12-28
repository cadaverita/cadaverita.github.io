import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { bitsOf, cleanHunt, emptyHunt, huntStep, mergeHunt, recallHunt, revealAfter, trayMessage, type Hunt } from "../src/lib/hunt.ts";
import { readJson, writeJson } from "../src/lib/storage.ts";

const all = [3, 1, 0, 6, 5, 4, 2].reduce((h: Hunt, moth) => huntStep(h, { type: "catch", moth }), emptyHunt);
const spell = (order: number[]) => order.reduce((h, moth) => huntStep(h, { type: "place", moth }), all);
test("P is 01010000", () => assert.equal(bitsOf("P"), "01010000"));
test("catching the same moth twice counts once", () => assert.equal(huntStep(huntStep(emptyHunt, { type: "catch", moth: 2 }), { type: "catch", moth: 2 }).found.length, 1));
test("the word solves it, with the two As either way round", () => {
  assert.equal(spell([0, 1, 2, 3, 4, 5, 6]).solved, true);
  assert.equal(spell([0, 3, 2, 1, 4, 5, 6]).solved, true);
});
test("a wrong word gives every letter back", () => { const h = spell([6, 1, 2, 3, 4, 5, 0]); assert.equal(h.solved, false); assert.deepEqual(h.placed, []); assert.equal(h.found.length, 7); });
test("letters cannot be placed before all seven are found", () => assert.deepEqual(huntStep(emptyHunt, { type: "place", moth: 0 }).placed, []));
test("a placed letter can be taken back, and is not placed twice", () => {
  const two = spell([0, 1, 1]);
  assert.deepEqual(two.placed, [0, 1]);
  assert.deepEqual(huntStep(two, { type: "takeBack", slot: 0 }).placed, [1]);
});
test("restart clears everything", () => assert.deepEqual(huntStep(spell([0, 1, 2, 3, 4, 5, 6]), { type: "restart" }), emptyHunt));
test("damaged progress starts fresh", () => {
  for (const bad of [null, "x", 7, {}, { found: "abc" }]) assert.deepEqual(cleanHunt(bad), emptyHunt);
  assert.deepEqual(cleanHunt({ found: [1, 1, 9, -1, "2", 4], solved: false }).found, [1, 4]);
  assert.equal(cleanHunt({ found: [1], solved: true }).solved, false);
});
test("messages", () => {
  assert.equal(trayMessage({ ...emptyHunt, found: [4] }, false), "There was something written on its wings.");
  assert.equal(trayMessage({ ...emptyHunt, found: [4, 1] }, false), "2 of 7");
  assert.equal(trayMessage(all, false), "Seven letters, all backwards. Put them in order.");
  assert.equal(trayMessage(all, true), "That is not the word. Chapter V knows it.");
  assert.equal(trayMessage(spell([0, 1, 2, 3, 4, 5, 6]), false), "Yes.");
});
test("progress from two tabs is added together", () => {
  const merged = mergeHunt({ found: [0, 2], solved: false, placed: [] }, { found: [2, 5], solved: false, placed: [] });
  assert.deepEqual(merged.found, [0, 2, 5]);
  assert.equal(mergeHunt(emptyHunt, spell([0, 1, 2, 3, 4, 5, 6])).solved, true);
});
test("blocked memory never throws", () => {
  const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
  Object.defineProperty(globalThis, "localStorage", { value: blocked, configurable: true });
  assert.deepEqual(readJson("moths", cleanHunt), emptyHunt);
  assert.doesNotThrow(() => writeJson("moths", emptyHunt));
  Reflect.deleteProperty(globalThis, "localStorage");
});

const holding = (found: number[], placed: number[] = []): Hunt => ({ found, solved: false, placed });
const then = (hunt: Hunt, moth: number) => huntStep(hunt, { type: "catch", moth }).found;
test("a restart this tab missed is not undone by its next catch", () => assert.deepEqual(then(recallHunt(holding([1]), holding([]), false), 2), [2]));
test("memory cleared altogether is also a restart", () => assert.deepEqual(recallHunt(holding([1]), null, false), emptyHunt));
test("a late notice brings nothing back, because memory is read again", () => assert.deepEqual(recallHunt(emptyHunt, holding([]), false), emptyHunt));
test("letters placed here stay only while they are still found", () => assert.deepEqual(recallHunt(holding([0, 1], [1, 0]), holding([0]), false).placed, [0]));
test("letters already here keep their order", () => assert.deepEqual(recallHunt(holding([4, 1]), holding([1, 2, 4]), false).found, [4, 1, 2]));
test("blocked memory leaves this tab as it is", () => assert.deepEqual(recallHunt(holding([1, 2]), undefined, false), holding([1, 2])));
test("after a failed write this tab keeps its moths", () => {
  assert.deepEqual(recallHunt(holding([1]), null, true).found, [1]);
  assert.deepEqual(recallHunt(holding([1]), holding([3]), true).found, [1, 3]);
});
test("two tabs catching different moths keep both", () => assert.deepEqual(then(recallHunt(holding([1]), holding([1, 4]), false), 2), [1, 4, 2]));
test("blocked memory reads as undefined, an empty one as null", () => {
  const as = (getItem: () => string | null) => Object.defineProperty(globalThis, "localStorage", { value: { getItem }, configurable: true });
  as(() => null);
  assert.equal(readJson("moths", (v) => v), null);
  as(() => { throw new Error("blocked"); });
  assert.equal(readJson("moths", (v) => v), undefined);
  Reflect.deleteProperty(globalThis, "localStorage");
});

test("the reveal is owed once, and only by the action that solves", () => {
  const six = spell([0, 1, 2, 3, 4, 5]);
  const solved = huntStep(six, { type: "place", moth: 6 });
  assert.equal(revealAfter("no", six, solved), "due");
  assert.equal(revealAfter("no", solved, huntStep(solved, { type: "takeBack", slot: 0 })), "no");
  assert.equal(revealAfter("playing", solved, solved), "playing");
  assert.equal(revealAfter("no", all, six), "no"); // not yet the word
  assert.equal(revealAfter("playing", solved, huntStep(solved, { type: "restart" })), "no");
});

// the word is a secret, not a lock: only the hunt's own script may hold it
const unbuilt = existsSync("out") ? false : "out/ is missing: run npm run build first";
test("nothing built gives the word away outside script", { skip: unbuilt }, () => {
  const files = readdirSync("out", { recursive: true, encoding: "utf8" }).filter((file) => statSync(join("out", file)).isFile());
  assert.ok(files.some((file) => file.startsWith("compendium") && file.endsWith(".html")));
  for (const file of files) {
    assert.doesNotMatch(file, /paragon/i);
    if (file.endsWith(".js")) continue;
    const text = readFileSync(join("out", file), "utf8");
    assert.doesNotMatch(file.endsWith(".html") ? text.replace(/<script\b[\s\S]*?<\/script>/gi, "") : text, /paragon/i, file);
  }
});
