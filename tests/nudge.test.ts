import assert from "node:assert/strict";
import { test } from "node:test";
import { nudge, room } from "../src/lib/nudge.ts";

test("leaves a block taller than the free space alone", () => {
  assert.equal(nudge(120, 1880, 57, 560), 0); // About's plain text, below the header
  assert.equal(nudge(-200, 900, 57, 560), 0);
});

test("scrolls up for a control under the header", () => {
  assert.equal(nudge(30, 65, 62, 800), -40);
});

test("leaves one that already fits", () => {
  assert.equal(nudge(200, 240, 57, 560), 0);
});

test("scrolls down for a control under a tray at the bottom", () => {
  assert.equal(nudge(285, 637, 83, 568), 77);
});

test("never pushes the start of a tight fit out of view", () => {
  assert.equal(nudge(400, 900, 57, 560), 341.5);
});

test("takes a tall tray at the foot of a short window for a bottom one", () => {
  // 915x412: the tray starts above the middle, with far more room over it than under it
  assert.deepEqual(room(57, { top: 190, bottom: 400 }, 412), { from: 57, to: 190 });
});

test("takes a tray under the header, or hanging from it, for a top one", () => {
  assert.deepEqual(room(57, { top: 57, bottom: 154 }, 800), { from: 154, to: 800 });
  assert.deepEqual(room(57, { top: 14, bottom: 62 }, 800), { from: 62, to: 800 });
});
