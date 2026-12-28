import test from "node:test";
import assert from "node:assert/strict";
import { CELLS, NERVE_INKS, paint, type Scene } from "../src/lib/nerves.ts";

const scene: Scene = { width: 102, height: 105, scale: 102 / 650, time: 0, open: -1, hover: null, firedAt: -9, still: true };

test("eight cells, in the order of the plain page", () =>
  assert.deepEqual(CELLS.map((c) => c.name), ["Now", "Open to", "Ask me about", "Education", "Recognition", "Certifications", "Skills", "Contact"]));

test("one known color number for every block", () => {
  const blocks = paint(scene);
  assert.equal(blocks.length, 10710);
  assert.ok(blocks.every((b) => b < NERVE_INKS.length));
  assert.ok(blocks.filter((b) => b !== 0).length > 500);
});

test("the same scene gives the same picture, and an open cell another one", () => {
  assert.deepEqual(paint(scene), paint(scene));
  assert.notDeepEqual(paint({ ...scene, open: 6 }), paint(scene));
});

test("a still scene ignores the clock, a moving one does not", () => {
  assert.deepEqual(paint({ ...scene, time: 12.3 }), paint(scene));
  const moving = { ...scene, still: false };
  assert.notDeepEqual(paint({ ...moving, time: 12.3 }), paint(moving));
  assert.deepEqual(paint({ ...moving, time: 12.3 }), paint({ ...moving, time: 12.3 }));
});

// A closed cell has one block of the brightest red, its eye. More of it around the cell or on
// its label means the open cell's nerve runs through, and the cell looks chosen.
test("under the map, the way to the text box keeps clear of every closed cell and its label", () => {
  const phone = { width: 118, height: 121, scale: 335 / 620 / 3, block: 3, below: true, hover: null, firedAt: -9 };
  // measured at 375 pixels: left and right end of each label, which is 46 tall
  const labels = [[82, 163], [254, 391], [377, 613], [443, 614], [387, 593], [203, 431], [67, 167], [13, 144]];
  for (const time of [0, 7.3, 21.9]) {
    for (let open = -1; open < CELLS.length; open++) {
      const blocks = paint({ ...phone, time, open, still: false });
      // before the nerve to the text box has begun to grow: only the eyes and the wandering digits
      const without = paint({ ...phone, time, open: -1, firedAt: 1e6, still: false });
      CELLS.forEach(({ name, at: [cx, cy] }, i) => {
        if (i === open) return;
        let lit = 0;
        blocks.forEach((ink, n) => {
          const [x, y] = [(n % phone.width) / phone.scale, Math.floor(n / phone.width) / phone.scale];
          const near = Math.hypot(x - cx, y - cy) < 50 || (x > labels[i][0] - 5 && x < labels[i][1] + 5 && y > cy + 18 && y < cy + 66);
          if (near && ink === 6 && without[n] !== 6) lit++;
        });
        assert.equal(lit, 0, `open: ${CELLS[open]?.name ?? "center"}, lit: ${name}, at ${time} s`);
      });
    }
  }
});
