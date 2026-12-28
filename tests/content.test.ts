import test from "node:test";
import assert from "node:assert/strict";
import { linkNamed, profile, surfaceRecognition } from "../src/content/profile.ts";
import { projectCount, projects } from "../src/content/projects.ts";
import { extraSkills, families, otherSkills } from "../src/content/skills.ts";
import { newest, readEntries } from "../src/lib/entries.ts";
import { SEAL } from "../src/lib/seal.ts";
import { countWord } from "../src/lib/words.ts";

const ring = families.flatMap((f) => f.skills);

test("no project is the secret one", () => assert.doesNotMatch(JSON.stringify([projects, profile]), /paragon/i));
test("exactly three projects are featured", () => assert.equal(projects.filter((p) => p.featured).length, 3));
test("the count is one more than can be reached", () => assert.equal(projectCount, projects.length + 1));
test("counts are written as words up to twenty", () => {
  assert.deepEqual([1, 10, 11, 20, 21].map(countWord), ["One", "Ten", "Eleven", "Twenty", "21"]);
});

test("every ring skill a project uses has a rune", () => {
  for (const p of projects) for (const s of p.skills) assert.ok(ring.includes(s), `${p.title}: "${s}" is not a ring skill in skills.ts`);
});
test("chapter V's skills are all on the ring", () => {
  for (const s of SEAL) assert.ok(ring.includes(s), `${s} must stay on the ring: chapter V is written with it`);
});
test("the ring has no more skills than a phone has room for", () =>
  assert.ok(ring.length <= 28, `The ring has ${ring.length} skills. With more than 28, the tap areas on a phone would become too small. List the extra ones in extraSkills instead.`));
test("every skill on the surface is also in the compendium", () => {
  const all = [...ring, ...extraSkills.flat(), ...otherSkills.flatMap((f) => f.skills)].map((s) => s.toLowerCase());
  for (const s of profile.surfaceSkills.flatMap((g) => g.skills)) assert.ok(all.includes(s.toLowerCase()), s);
});

test("every entry of both books can be read", () => {
  for (const kind of ["diary", "bestiary"] as const) {
    const entries = readEntries(kind);
    assert.ok(entries.length > 0, kind);
    assert.equal(newest(entries).order, Math.max(...entries.map((e) => e.order)));
  }
});
test("the two original essays are there in full", () => {
  const diary = readEntries("diary");
  const essay = (title: string) => diary.find((e) => e.title === title) ?? assert.fail(`"${title}" is missing`);
  const ethics = essay("The ethics of technology");
  const everyday = essay("Technology in everyday life");
  assert.deepEqual([ethics.date, everyday.date], ["31 July 2025", "31 July 2025"]);
  assert.match(ethics.html, /^<p>Technology is not inherently neutral;[\s\S]{400,}rather than exploit it\.<\/p>\s*$/);
  assert.match(everyday.html, /^<p>We have woven digital systems[\s\S]{400,}more fulfilling lives\.<\/p>\s*$/);
});
test("a creature is in the display case", () => assert.ok(readEntries("bestiary").some((e) => e.specimen)));

test("both recognition lists have the same length", () => assert.equal(surfaceRecognition.length, profile.recognition.length));
test("links are found by name", () => {
  assert.match(linkNamed("Email").href, /^mailto:/);
  assert.throws(() => linkNamed("Fax"), /Fax/);
});
