import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import crypto from "node:crypto";

const generated = path.resolve("test/.generated/runtime-manifest");
const entry = path.join(generated, "entry.ts");
const output = path.join(generated, "runtime-manifest.mjs");

async function load() {
  await mkdir(generated, { recursive: true });
  const desktop = path.resolve("../desktop/src/workbench/runtime-manifest").split(path.sep).join("/");
  await writeFile(entry, `export * from "${desktop}";\n`);
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile: output, target: "node22", logLevel: "silent" });
  return import(`${pathToFileURL(output).href}?${Date.now()}`);
}

test.after(async () => rm(generated, { recursive: true, force: true }));

test("Windows runtime checker verifies a generated unpacked engine manifest", async () => {
  const { checkWorkbenchRuntime, treeDigest } = await load();
  const resources = path.join(generated, "resources");
  const engineRoot = path.join(resources, "app.asar.unpacked", "node_modules", "@anthropic-ai", "claude-agent-sdk-win32-x64");
  await mkdir(engineRoot, { recursive: true });
  const engine = Buffer.from("test claude engine");
  await writeFile(path.join(engineRoot, "claude.exe"), engine);
  const files = [["claude.exe", engine.length, crypto.createHash("sha256").update(engine).digest("hex")]];
  const manifest = { schema: 1, components: { claudeCode: { id: "claude-code", version: "2.1.329", root: "app.asar.unpacked/node_modules/@anthropic-ai/claude-agent-sdk-win32-x64", entry: "claude.exe", files, treeSha256: treeDigest(files) }, portableGit: null } };
  await mkdir(path.join(resources, "app.asar", "build"), { recursive: true });
  await writeFile(path.join(resources, "app.asar", "build", "runtime-manifest.json"), JSON.stringify(manifest));
  const verified = await checkWorkbenchRuntime({ resourcesPath: resources, packaged: true, platform: "win32", expectedEngine: null, cacheFile: path.join(generated, "cache.json") });
  assert.equal(verified.state, "verified");
  const missing = await checkWorkbenchRuntime({ resourcesPath: path.join(generated, "missing"), packaged: true, platform: "win32", expectedEngine: null });
  assert.equal(missing.state, "blocked");
  assert.equal(missing.problems[0].code, "manifest_missing");
});
