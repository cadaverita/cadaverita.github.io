// Reads the diary and bestiary Markdown files. Build time only: it uses the file system.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";
import { EMBLEMS } from "./art.ts";

export type Entry = {
  slug: string;
  title: string;
  order: number;
  date?: string;
  emblem?: keyof typeof EMBLEMS;
  note?: string;
  facts: [string, string][];
  specimen?: true;
  surface?: true;
  html: string;
};

const factLabels: Record<string, string> = { habitat: "Habitat", caught: "Caught", behavior: "Behavior", remains: "Remains" };
const known = new Set(["title", "order", "date", "emblem", "note", "specimen", "surface", ...Object.keys(factLabels)]);

// Without the quotes around the whole of it. Quotes and apostrophes inside a value stay.
const unquoted = (value: string) => {
  const match = /^"([^"]*)"$|^'((?:[^']|(?<=\w)'(?=\w))*)'$/.exec(value);
  return match ? (match[1] ?? match[2]) : value;
};

// The page's title is h1 and an entry's is h2, so headings written inside an entry start at h3.
const markdown = new Marked({
  walkTokens(token) {
    if (token.type === "heading" && token.depth < 3) token.depth = 3;
  },
});

const isEmblem = (name: string): name is keyof typeof EMBLEMS => Object.hasOwn(EMBLEMS, name);

export function parseEntry(slug: string, source: string): Entry {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(text);
  if (!match) throw new Error(`${slug}.md: missing the "---" header`);

  const fields: Record<string, string> = {};
  const facts: [string, string][] = [];
  for (const line of match[1].split("\n")) {
    const colon = line.indexOf(":"); // only the first colon splits, so values may hold more
    if (colon < 0) continue;
    const key = line.slice(0, colon).trim();
    const value = unquoted(line.slice(colon + 1).trim());
    if (!known.has(key)) throw new Error(`${slug}.md: unknown field "${key}". The fields are: ${[...known].join(", ")}`);
    fields[key] = value;
    if (Object.hasOwn(factLabels, key)) facts.push([factLabels[key], value]);
  }

  const { title, date, emblem, note, specimen, surface } = fields;
  const order = Number(fields.order);
  if (!title) throw new Error(`${slug}.md: no title`);
  if (!Number.isFinite(order)) throw new Error(`${slug}.md: no order number`);
  if (emblem && !isEmblem(emblem)) throw new Error(`${slug}.md: unknown emblem "${emblem}"`);

  return {
    slug,
    title,
    order,
    ...(date && { date }),
    ...(emblem && isEmblem(emblem) && { emblem }),
    ...(note && { note }),
    facts,
    ...(specimen === "true" && { specimen: true as const }),
    ...(surface === "true" && { surface: true as const }),
    html: markdown.parse(match[2], { async: false }),
  };
}

// Highest order first for the diary, lowest first for the bestiary.
export function readEntries(kind: "diary" | "bestiary"): Entry[] {
  const folder = join(process.cwd(), "src", "content", kind);
  if (!existsSync(folder)) return [];
  const entries = readdirSync(folder)
    .filter((file) => file.endsWith(".md"))
    .map((file) => parseEntry(file.slice(0, -3), readFileSync(join(folder, file), "utf8")));
  return entries.sort((a, b) => (kind === "diary" ? b.order - a.order : a.order - b.order));
}

// The entry added last, whichever way the book is read.
export function newest(entries: Entry[]): Entry {
  return entries.reduce((latest, entry) => (entry.order > latest.order ? entry : latest));
}

// The entries marked for the public page. Only what that page shows, because whatever is
// handed to it can be read in its source.
export type SurfaceEntry = Pick<Entry, "slug" | "title" | "html">;
export function surfaceEntries(entries: Entry[]): SurfaceEntry[] {
  return entries.filter((entry) => entry.surface).map(({ slug, title, html }) => ({ slug, title, html }));
}
