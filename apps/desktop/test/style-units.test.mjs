// Units that measure a glyph (ch, ex, ...) make Chromium style the whole page anew for every change from the moment one was
// used, also after its element is gone: with a diff of 5000 lines on the page each change then took over a second.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const frontend = path.resolve(import.meta.dirname, "../../frontend");
const unit = /(?<![\w#.-])(?:\d+\.?\d*|\.\d+)(?:ch|ex|ic|cap|rch|rex|ric|rcap)(?=[\s;,)}"'`!])/;

test("the interface uses no unit that measures a glyph", () => {
  for (const bad of ["max-width:42ch}", "padding: .35ex .45em;", "min-width: 3ch;"]) assert.match(bad, unit);
  for (const fine of ["1.8em;", "#1ec ", "3 chars", "a3ch;"]) assert.doesNotMatch(fine, unit);
  const found = ["src", "public"].flatMap((dir) => readdirSync(path.join(frontend, dir), { recursive: true })
    .map((name) => path.join(dir, String(name))).filter((name) => /\.(vue|css|js|ts)$/.test(name))
    .filter((name) => unit.test(readFileSync(path.join(frontend, name), "utf8"))));
  assert.deepEqual(found, []);
});
