import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { SEAL } from "../src/lib/seal.ts";

// the word itself is searched for in hunt.test.ts; these are the other ways the secret could leak
const unbuilt = existsSync("out") ? false : "out/ is missing: run npm run build first";
const files = () => readdirSync("out", { recursive: true, encoding: "utf8" }).filter((file) => statSync(join("out", file)).isFile());
const read = (file: string) => readFileSync(join("out", file), "utf8");

test("the surface does not link to the compendium", { skip: unbuilt }, () => {
  assert.doesNotMatch(read("index.html").replace(/<script\b[\s\S]*?<\/script>/gi, ""), /href="\/compendium/);
});
test("search engines are told to skip every compendium page", { skip: unbuilt }, () => {
  const pages = files().filter((file) => file.startsWith("compendium") && file.endsWith(".html"));
  assert.ok(pages.length > 0);
  for (const page of pages) assert.match(read(page), /<meta name="robots" content="[^"]*noindex/, page);
});
test("no fonts are fetched from Google", { skip: unbuilt }, () => {
  const pages = files().filter((file) => /\.(html|css|js)$/.test(file));
  assert.ok(pages.some((file) => file.endsWith(".css")));
  for (const file of pages) assert.doesNotMatch(read(file), /fonts\.(googleapis|gstatic)\.com/, file);
});
test("the files GitHub Pages and Discord need are published", { skip: unbuilt }, () => {
  for (const file of [".nojekyll", ".well-known/discord"]) assert.ok(existsSync(join("out", file)), file);
});
// Up to 400 characters between two names: more than a rune's whole drawing takes.
const inOrder = new RegExp(SEAL.map((name) => `\\b${name}\\b`).join("[\\s\\S]{0,400}?"));
test("nothing built names chapter V's skills in order", { skip: unbuilt }, () => {
  assert.match(SEAL.join(" "), inOrder);
  for (const file of files().filter((file) => /\.(html|txt|js)$/.test(file))) assert.ok(!inOrder.test(read(file)), file);
});
test("the public page's source holds an essay's text and nothing else of it", { skip: unbuilt }, () => {
  const source = read("index.html");
  assert.ok(source.includes("rather than exploit it."));
  for (const field of ["emblem", "facts", "specimen", "order", "note"]) assert.ok(!new RegExp(`"${field}\\\\?":`).test(source), field);
});
