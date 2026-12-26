// The desktop process signs the chosen folder, the backend reads the signature: two clocks that can be some milliseconds apart.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = fs.realpathSync.native(await mkdtemp(path.resolve("test/.generated/folder-handle-")));
  const entry = path.join(dir, "entry.js"), src = (p) => JSON.stringify(path.resolve(p).replaceAll("\\", "/"));
  fs.writeFileSync(entry, `export { createFolderHandleIssuer, FOLDER_HANDLE_TTL_MS } from ${src("../desktop/src/workbench/folders.ts")}; export { createFolderHandleResolver } from ${src("src/workbench/diagnostics.ts")};`);
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile: path.join(dir, "out.mjs"), logLevel: "error", packages: "external" });
  mod = await import(pathToFileURL(path.join(dir, "out.mjs")).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("a folder chosen a moment ago is accepted when the backend's clock is a little behind", async () => {
  const at = Date.now(), chosen = async (ahead, account = "local:a") => {
    const issuer = mod.createFolderHandleIssuer({ now: () => at + ahead });
    const read = mod.createFolderHandleResolver(issuer.publicKey, { now: () => at });
    return read(account, (await issuer.issue(dir, "local:a")).folderHandle).then((p) => p === dir, (e) => e.code);
  };
  for (const ahead of [0, 5, 200, -5000]) assert.equal(await chosen(ahead), true, `${ahead} ms`);
  assert.equal(await chosen(60_000), "FORBIDDEN", "not one from the future");
  assert.equal(await chosen(-mod.FOLDER_HANDLE_TTL_MS), "FORBIDDEN", "nor one that has run out");
  assert.equal(await chosen(0, "local:b"), "FORBIDDEN", "nor one of another account");
});
