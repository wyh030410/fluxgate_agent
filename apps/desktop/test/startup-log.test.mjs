// Startup logs written by versions whose backend printed request bodies: what those lines held must not stay on the disk.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

fs.mkdirSync(path.join(import.meta.dirname, ".generated"), { recursive: true });
const root = fs.mkdtempSync(path.join(import.meta.dirname, ".generated", "startup-log-"));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const outfile = path.join(root, "startup.mjs");
await build({ entryPoints: [path.resolve(import.meta.dirname, "../src/startup.ts")], bundle: true, platform: "node", format: "esm", outfile, logLevel: "error" });
const { createStartupLog } = await import(pathToFileURL(outfile).href);

const SECRET = "SWORDFISH", D = "\x1b[2m", E = "\x1b[0m", at = "2026-01-01T00:00:00.000Z";
const old = [
  `${at} backend spawned pid=1`,
  `${at} [backend] ${D}10:00:00${E} \x1b[36mPOST${E} /api/v1/workbench/commands`,
  `  ${D}body: {"type":"mcp.add","server":{"env":[{"key":"T","value":"${SECRET}1","secret":true}]}}${E}`,
  `${at} [backend] ${D}body: {"answer":"${SECRET}2`, // one line that came in two pieces
  `${at} [backend] ${SECRET}3"}${E}`,
  `  ${D}body: not json`,
  `${SECRET}4${E}`,
  `  body: ${SECRET}5`,
  `${at} backend exited code=0`,
  `  ${D}body: {"token":"${SECRET}6` // its end was cut off with the file
].join("\n");

test("request bodies are taken out of both logs, everything else stays", () => {
  const dir = path.join(root, "logs"), file = path.join(dir, "startup.log");
  fs.mkdirSync(dir);
  for (const f of [file, `${file}.previous`]) fs.writeFileSync(f, old);
  createStartupLog(dir).write("started");
  for (const f of [file, `${file}.previous`]) {
    const text = fs.readFileSync(f, "utf8");
    assert.ok(!text.includes(SECRET), text);
    assert.ok(text.includes("backend spawned pid=1") && text.includes("/api/v1/workbench/commands") && text.includes("backend exited code=0"), text);
  }
  assert.match(fs.readFileSync(file, "utf8"), / started\n$/);
  assert.deepEqual(fs.readdirSync(dir).sort(), ["startup.log", "startup.log.previous"]);
  const before = fs.readFileSync(`${file}.previous`, "utf8");
  createStartupLog(dir);
  assert.equal(fs.readFileSync(`${file}.previous`, "utf8"), before);
});

test("a log that cannot be rewritten is deleted; without a log nothing happens", () => {
  const dir = path.join(root, "stuck"), file = path.join(dir, "startup.log");
  createStartupLog(dir);
  assert.deepEqual(fs.readdirSync(dir), []);
  fs.writeFileSync(file, old);
  fs.mkdirSync(`${file}.new`); // in the way of the new file
  createStartupLog(dir);
  assert.equal(fs.existsSync(file), false);
});
