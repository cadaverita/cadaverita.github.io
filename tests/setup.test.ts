import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

test("the public files GitHub Pages and Discord need are present", () => {
  assert.ok(existsSync("public/.nojekyll"), "public/.nojekyll is missing");
  assert.ok(existsSync("public/.well-known/discord"), "public/.well-known/discord is missing");
});
