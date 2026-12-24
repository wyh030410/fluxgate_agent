// What stays of the retired script agents: their skills and prompts are read and written inside the workspace only,
// asking a model is refused, and the backend no longer carries (or starts) the agent framework.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { bundle } from "./helpers/integration.mjs";

await fs.mkdir("test/.generated", { recursive: true });
const dir = await fs.mkdtemp(path.resolve("test/.generated/agent-framework-"));
test.after(() => fs.rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
const m = await import(pathToFileURL(await bundle("src/agents/framework.ts", dir)).href);

test("files outside the workspace are refused, also through a link", async () => {
  const base = path.join(dir, "ws"), outside = path.join(dir, "outside");
  await fs.mkdir(base);
  await fs.mkdir(outside);
  await fs.writeFile(path.join(outside, "secret.md"), "secret");
  await fs.symlink(outside, path.join(base, "link"), "junction");
  const files = new m.LocalFilesystem({ basePath: base });
  for (const p of ["../outside/secret.md", path.join(outside, "secret.md"), "link/secret.md", "link/new/file.md"]) {
    await assert.rejects(files.readFile(p), /outside the workspace/, p);
    await assert.rejects(files.writeFile(p, "x", { recursive: true }), /outside the workspace/, p);
    await assert.rejects(files.exists(p), /outside the workspace/, p);
  }
  await assert.rejects(files.rmdir(".", { recursive: true }), /not removed/);
  await files.writeFile("a/b.md", "one", { recursive: true });
  await assert.rejects(files.writeFile("a/b.md", "two", { overwrite: false }), { code: "EEXIST" });
  assert.equal(await files.readFile("a/b.md", { encoding: "utf-8" }), "one");
});

test("skills are listed from their headers", async () => {
  const base = path.join(dir, "skills-ws");
  for (const [name, text] of Object.entries({ one: "---\r\nname: one\r\ndescription: \"first: it\"\r\n---\r\n\r\n# One\r\n", broken: "no header" })) {
    await fs.mkdir(path.join(base, "skills", name), { recursive: true });
    await fs.writeFile(path.join(base, "skills", name, "SKILL.md"), text);
  }
  const { skills } = new m.Workspace({ filesystem: new m.LocalFilesystem({ basePath: base }), skills: () => ["skills/one", "skills/broken"] });
  assert.deepEqual(await skills.list(), [{ name: "one", description: "first: it", path: "skills/one", instructions: "# One" }]);
  assert.equal((await skills.get("skills/one")).instructions, "# One");
  assert.equal(await skills.get("skills/other"), null);
});

test("an agent asks no model", async () => {
  const agent = new m.Mastra({ agents: { a: new m.Agent({ name: "A" }) } }).getAgent("a");
  for (const ask of [agent.generate(), agent.stream()]) await assert.rejects(ask, (e) => e.status === 410 && e.reason === "DIRECT_MODEL_DISABLED");
});

test("the backend bundle has no agent framework and no model provider in it", { timeout: 60_000 }, async () => {
  const r = await build({ entryPoints: ["src/index.ts"], bundle: true, platform: "node", format: "esm", target: "node22", write: false, outfile: path.join(dir, "b.mjs"), external: ["better-sqlite3", "sharp", "@img/*", "electron"], metafile: true, logLevel: "error" });
  const packages = Object.values(r.metafile.outputs)[0].inputs;
  assert.deepEqual(Object.keys(packages).filter((f) => /node_modules\/(@mastra|@ai-sdk|posthog|@posthog)/.test(f)), []);
});
