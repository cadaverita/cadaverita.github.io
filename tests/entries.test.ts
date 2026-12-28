import test from "node:test";
import assert from "node:assert/strict";
import { EMBLEMS } from "../src/lib/art.ts";
import { parseEntry, readEntries, surfaceEntries } from "../src/lib/entries.ts";

test("Windows line endings and a colon in the title", () => {
  const e = parseEntry("x", "---\r\ntitle: Go: a love story\r\norder: 3\r\n---\r\nFirst.\r\n\r\nSecond.\r\n");
  assert.equal(e.title, "Go: a love story");
  assert.equal(e.order, 3);
  assert.equal(e.html.match(/<p>/g)?.length, 2);
});
test("a file with no title names itself in the error", () => assert.throws(() => parseEntry("lost", "---\norder: 1\n---\nHi"), /lost/));
test("an unknown emblem stops the build and names the file", () =>
  assert.throws(() => parseEntry("typo", "---\ntitle: T\norder: 1\nemblem: sacles\n---\nHi"), /typo\.md: unknown emblem "sacles"/));
test("emblem, note and date can all be left out", () => {
  const e = parseEntry("bare", "---\ntitle: T\norder: 1\n---\nHi");
  assert.deepEqual([e.emblem, e.note, e.date], [undefined, undefined, undefined]);
});
test("bestiary facts keep their order", () => assert.deepEqual(
  parseEntry("x", "---\ntitle: T\norder: 1\nhabitat: a\ncaught: b\nbehavior: c\nremains: d\n---\n").facts,
  [["Habitat", "a"], ["Caught", "b"], ["Behavior", "c"], ["Remains", "d"]],
));
test("headings inside an entry sit below its title", () => {
  const e = parseEntry("h", "---\ntitle: T\norder: 1\n---\n# One\n\n## Two\n\n### Three\n\nSetext\n===\n");
  assert.equal(e.html.match(/<h3>/g)?.length, 4);
  assert.doesNotMatch(e.html, /<h[12]>/);
});
test("every drawn emblem is accepted", () => {
  for (const name of Object.keys(EMBLEMS)) assert.equal(parseEntry("x", `---\ntitle: T\norder: 1\nemblem: ${name}\n---\nHi`).emblem, name);
  assert.throws(() => parseEntry("x", "---\ntitle: T\norder: 1\nemblem: toString\n---\nHi"), /unknown emblem/);
});
test("an unknown field stops the build and names the file and the field", () => {
  assert.throws(() => parseEntry("typo", "---\ntitle: T\norder: 1\nemblme: scales\n---\nHi"), /typo\.md: unknown field "emblme"/);
  assert.throws(() => parseEntry("typo", "---\ntitle: T\norder: 1\ntoString: x\n---\nHi"), /unknown field "toString"/);
});
test("quotes around a whole value are removed, and others stay", () => {
  const read = (title: string) => parseEntry("q", `---\ntitle: ${title}\norder: "2"\nhabitat: 'A desk'\n---\nHi`);
  assert.equal(read('"Go: a love story"').title, "Go: a love story");
  assert.equal(read("'Quoted'").title, "Quoted");
  assert.equal(read("'Don't panic'").title, "Don't panic");
  for (const kept of ['"Half', "\"Mixed'", '"One" and "two"', "Taped: “First case.”"]) assert.equal(read(kept).title, kept);
  assert.equal(read("T").order, 2);
  assert.deepEqual(read("T").facts, [["Habitat", "A desk"]]);
});
test("only entries marked for the public page go there, with nothing but their text", () => {
  const entry = (slug: string, more: string) => parseEntry(slug, `---\ntitle: ${slug}\norder: 1\nemblem: scales\nnote: psst\n${more}---\nHi`);
  assert.deepEqual(surfaceEntries([entry("a", "surface: true\n"), entry("b", ""), entry("c", "surface: false\n")]), [{ slug: "a", title: "a", html: "<p>Hi</p>\n" }]);
  const shown = surfaceEntries(readEntries("diary")).map((e) => e.title);
  for (const title of ["The ethics of technology", "Technology in everyday life"]) assert.ok(shown.includes(title), title);
});
