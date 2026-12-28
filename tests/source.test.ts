import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SEAL } from "../src/lib/seal.ts";
import { hiddenCode, withoutComments } from "../src/lib/source.ts";

const pages = ["", "works/", "diary/", "bestiary/", "about/", "v/"];
const shownBy = (page: string) => {
  const source = readFileSync(`src/app/(compendium)/compendium/${page}page.tsx`, "utf8");
  const file = /hiddenCode\("([^"]+)"\)/.exec(source)?.[1];
  assert.ok(file, `${page}page.tsx has no hiddenCode("...")`);
  return file;
};

test("no page's background text explains the hunt", () => {
  for (const page of pages) {
    const file = shownBy(page);
    const shown = hiddenCode(file);
    assert.ok(shown.length > 200, file);
    assert.doesNotMatch(shown, /moth hunt|paragon/i, file);
    // no whole-line comment from the file is left
    for (const [, comment] of readFileSync(`src/${file}`, "utf8").matchAll(/^\s*\/\/ *(.+?)\s*$/gm))
      assert.ok(!shown.includes(comment), `${file}: ${comment}`);
  }
});

// the skills one after another, with no other word but a little code between them
const inOrder = new RegExp(SEAL.map((name) => `\\b${name}\\b`).join("[\\s\\S]{0,40}?"));
test("no page's background text lists chapter V's skills", () => {
  assert.match(JSON.stringify(SEAL), inOrder);
  for (const page of pages) assert.doesNotMatch(hiddenCode(shownBy(page)), inOrder, shownBy(page));
});

test("every kind of comment goes, and strings with slashes stay", () => {
  const out = withoutComments(
    "x.tsx",
    [
      "// secret one",
      "/** secret two */",
      'const url = "https://example.com/a"; // secret three',
      "const t = `https://${url} /* kept */`; /* secret four */",
      "const r = /[/*]\\/\\//g;",
      "const a = <a href='https://example.com/b'>it's {/* secret five */} here // shown</a>;",
      "const done = 1;",
    ].join("\n"),
  );
  assert.doesNotMatch(out, /secret/);
  assert.doesNotMatch(out, /\{\s*\}/);
  for (const kept of ['"https://example.com/a"', "`https://${url} /* kept */`", "/[/*]\\/\\//g", "'https://example.com/b'", "here // shown", "const done = 1;"])
    assert.ok(out.includes(kept), `${kept} is missing from ${out}`);
});

test("web addresses in a real file survive", () => assert.match(hiddenCode("content/profile.ts"), /"https:\/\//));
