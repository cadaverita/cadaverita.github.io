import test from "node:test";
import assert from "node:assert/strict";
import { onlySkip } from "../src/lib/skip.ts";

const skip = {} as HTMLElement;
function press(key: string, { focused = true, ...more }: { focused?: boolean; repeat?: boolean; ctrlKey?: boolean } = {}) {
  Object.defineProperty(globalThis, "document", { value: { activeElement: focused ? skip : null }, configurable: true });
  const seen: string[] = [];
  onlySkip(skip, () => seen.push("end"))({ key, preventDefault: () => seen.push("held"), stopPropagation: () => seen.push("kept"), ...more } as unknown as KeyboardEvent);
  Reflect.deleteProperty(globalThis, "document");
  return seen.join(" ");
}

test("Escape ends it", () => assert.equal(press("Escape"), "kept held end"));
test("Enter and Space press Skip, once and only when it has focus", () => {
  for (const key of ["Enter", " "]) {
    assert.equal(press(key), "kept");
    assert.equal(press(key, { repeat: true }), "kept held");
    assert.equal(press(key, { focused: false }), "kept held");
  }
});
test("no other key reaches the page, but the browser's own shortcuts do", () => {
  assert.equal(press("Tab"), "kept held");
  assert.equal(press("PageDown"), "kept held");
  assert.equal(press("r", { ctrlKey: true }), "");
  assert.equal(press("F5"), "");
});
