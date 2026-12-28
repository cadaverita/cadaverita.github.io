import test from "node:test";
import assert from "node:assert/strict";
import { flap, phases } from "../src/lib/reveal.ts";

test("nothing has happened at the start", () => assert.deepEqual(phases(0), { dark: 0, moth: 0, word: 0, fly: 0, done: false }));
test("by 4.7 seconds the moth is whole and the word has not begun", () => assert.deepEqual([phases(4.7).moth, phases(4.7).word], [1, 0]));
test("by 6.7 seconds the word is whole and has not left", () => assert.deepEqual([phases(6.7).word, phases(6.7).fly], [1, 0]));
test("it is over at 8.1 seconds, and not before", () => {
  assert.equal(phases(8).done, false);
  assert.equal(phases(8.1).done, true);
});
test("the dark rises once and falls once, so it cannot flash", () => {
  let [last, falling] = [0, false];
  for (let ms = 0; ms <= 9000; ms += 10) {
    const { dark } = phases(ms / 1000);
    assert.ok(dark >= 0 && dark <= 1);
    assert.ok(Math.abs(dark - last) < 0.02, `a jump at ${ms}ms`);
    if (dark < last) falling = true;
    else if (falling) assert.ok(dark === last, `rises again at ${ms}ms`);
    last = dark;
  }
  assert.equal(last, 0);
});

test("the wings beat twice, only while the moth stands whole", () => {
  const at = Array.from({ length: 901 }, (_, i) => flap(i / 100));
  const beats = at.filter((v, i) => v < 0.9 && v < at[i - 1] && v <= at[i + 1]);
  assert.equal(beats.length, 2);
  at.forEach((v, i) => {
    assert.ok(v >= 0.8 - 1e-9 && v <= 1);
    if (i <= 320 || i >= 470) assert.equal(v, 1, `moving at ${i / 100}s`);
    if (i) assert.ok(Math.abs(v - at[i - 1]) < 0.02, `a jump at ${i / 100}s`);
  });
});
