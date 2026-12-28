import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { COVER } from "../src/components/door/cover.ts";
import { closing, createEater, holesPath, readReturn, withTimeout } from "../src/lib/door.ts";
import { BACK_KEY, COVER_ID, PLACE_KEY } from "../src/lib/doorstep.ts";

const run = (o: { width: number; height: number; block: number; quick: boolean }) => {
  const e = createEater({ ...o, from: [300, 200] });
  for (let t = 0; t < 12; t += 0.07) if (e.step(t).left === 0) return t;
  return Infinity;
};

test("everything is eaten in about six seconds, on a computer and a phone", () => {
  for (const s of [{ width: 1280, height: 800, block: 12 }, { width: 375, height: 812, block: 9 }]) {
    const t = run({ ...s, quick: false });
    assert.ok(t > 4 && t < 7.5, String(t));
  }
});
test("a returning visitor waits less than two seconds", () => assert.ok(run({ width: 1280, height: 800, block: 12, quick: true }) < 2));
test("holes never close while eating", () => {
  const e = createEater({ width: 600, height: 400, block: 12, from: [300, 200], quick: false });
  e.step(1);
  const open = [...Array(1700).keys()].filter((i) => e.isOpen(i));
  e.step(2);
  assert.ok(open.length > 0 && open.every((i) => e.isOpen(i)));
});
test("a step names each block once, when it is eaten", () => {
  const e = createEater({ width: 600, height: 400, block: 12, from: [300, 200], quick: true });
  const seen: number[] = [];
  let left = Infinity;
  for (let t = 0; left; t += 0.07) {
    const step = e.step(t);
    seen.push(...step.fresh);
    left = step.left;
  }
  assert.equal(seen.length, 50 * 34);
  assert.equal(new Set(seen).size, seen.length);
});
test("one moth begins, more climb out of its hole, and none come for a returning visitor", () => {
  const o = { width: 1280, height: 800, block: 12, from: [300, 200] as [number, number] };
  const e = createEater({ ...o, quick: false });
  assert.deepEqual(e.moths(0).map((m) => [m.x, m.y, m.small]), [[300, 200, false]]);
  assert.equal(e.moths(3).length, 8);
  assert.deepEqual(createEater({ ...o, quick: true }).moths(1), []);
});
test("after a long pause it is simply finished", () => {
  const e = createEater({ width: 1280, height: 800, block: 12, from: [300, 200], quick: false });
  e.step(1);
  assert.equal(e.step(60).left, 0);
});
test("holesPath joins blocks in a row", () => assert.equal(holesPath((i) => i < 2, 3, 1, 10), "M0 0M0 0H20V10H0Z"));

test("going back, the holes only ever close, and all have in 1.1 seconds", () => {
  const still = closing({ width: 1280, height: 800, block: 12, from: [300, 200] });
  const cells = [...Array(107 * 67).keys()];
  assert.ok(cells.every((i) => still(i, 0)));
  for (let t = 0.1; t < 1.1; t += 0.1) assert.ok(cells.every((i) => still(i, t - 0.1) || !still(i, t)));
  assert.ok(!cells.some((i) => still(i, 1.1)));
});

test("a compendium that never loads is given up on", async () => assert.equal(await withTimeout(new Promise(() => {}), 20), "late"));
test("one that loads in time is not, and a failure is passed on", async () => {
  assert.equal(await withTimeout(Promise.resolve(7), 1000), 7);
  await assert.rejects(withTimeout(Promise.reject(new Error("no")), 1000));
});
test("a shared link has no saved place", () => {
  for (const bad of [null, "", "abc", "-5"]) assert.equal(readReturn(bad), null);
  assert.equal(readReturn("2255"), 2255);
});

// ---- the script in the page's head, run against a pretend page ----
type Visit = { from?: string; type?: string; blocked?: boolean };
type Made = { id?: string; textContent?: string; dataset: Record<string, string> };
const HERE = "https://site.test";
function cover(store: Map<string, string>, { from = "/compendium/", type = "navigate", blocked = false }: Visit = {}) {
  const made: Made[] = [];
  const timers: [() => void, number][] = [];
  const session = { getItem: (k: string) => store.get(k) ?? null, removeItem: (k: string) => store.delete(k) };
  const page = {
    referrer: from && new URL(from, HERE).href,
    createElement: () => ({ dataset: {} }),
    head: { appendChild: (e: Made) => made.push(e) },
  };
  const scope = {
    get sessionStorage() {
      if (blocked) throw new Error("SecurityError");
      return session;
    },
  };
  new Function("scope", "document", "location", "performance", "setTimeout", `with(scope){${COVER}}`)(
    scope, page, { origin: HERE }, { getEntriesByType: () => [{ type }] }, (f: () => void, ms: number) => timers.push([f, ms]),
  );
  return { made, timers };
}
// what "Return to the surface" leaves behind: the mark, beside the place saved on the way in
const place = (at?: string) => new Map([[BACK_KEY, "yes"], ...(at === undefined ? [] : [[PLACE_KEY, at] as [string, string]])]);

test("the cover goes on for a return and comes off after 2.5 seconds by itself", () => {
  const { made, timers } = cover(place("2255"));
  assert.equal(made.length, 1);
  assert.equal(made[0].id, COVER_ID);
  assert.equal(made[0].dataset.at, "2255");
  assert.match(made[0].textContent!, /#020000/);
  assert.equal(timers[0][1], 2500);
  timers[0][0]();
  assert.equal(made[0].textContent, "");
});
test("returning again, after the Back button or not, finds the same place", () => {
  const store = place("2255");
  for (const type of ["navigate", "back_forward", "navigate"]) {
    store.set(BACK_KEY, "yes"); // "Return" was pressed again
    assert.equal(cover(store, { type }).made[0]?.dataset.at, type === "navigate" ? "2255" : undefined);
  }
});
test("without the mark of the return link the page simply opens", () => {
  const store = place("2255");
  store.delete(BACK_KEY);
  assert.equal(cover(store).made.length, 0);
  assert.equal(store.get(PLACE_KEY), "2255");
});
test("the mark serves once, whether or not it was of use", () => {
  for (const visit of [{}, { type: "reload" }, { from: "" }, { from: "https://elsewhere.test/" }]) {
    const store = place("2255");
    cover(store, visit);
    assert.equal(store.has(BACK_KEY), false, JSON.stringify(visit));
    assert.equal(cover(store).made.length, 0);
  }
});
test("only a visitor from another page of this site is coming back", () => {
  for (const from of ["/compendium/", "/compendium/works/?a#b"]) assert.equal(cover(place("10"), { from }).made.length, 1, from);
  // typed or stripped, the public page itself, and other sites
  for (const from of ["", "/", "/?fresh", "https://elsewhere.test/compendium/", "http://site.test/compendium/"])
    assert.equal(cover(place("10"), { from }).made.length, 0, from);
});
test("no cover without a saved place, or for a reload, the Back button or blocked storage", () => {
  assert.equal(cover(place()).made.length, 0);
  assert.equal(cover(place("abc")).made.length, 0);
  assert.equal(cover(place("10"), { type: "reload" }).made.length, 0);
  assert.equal(cover(place("10"), { type: "back_forward" }).made.length, 0);
  assert.equal(cover(place("10"), { blocked: true }).made.length, 0);
});

const unbuilt = existsSync("out") ? false : "out/ is missing: run npm run build first";
test("the public page never says where the moth leads", { skip: unbuilt }, () => {
  const html = readFileSync("out/index.html", "utf8");
  assert.doesNotMatch(html, /\/compendium/i);
  assert.equal(html.replace(/<script\b[\s\S]*?<\/script>/gi, "").match(/compendium/gi)?.length, 1); // the label
});
