// The repair request the app sends by itself for a pull request is no message of the user: the conversation shows one
// line for it, Up and the export do not count it among the user's words.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

let mod, dir;
const src = path.resolve("../frontend/src");
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/auto-fix-display-"));
  fs.writeFileSync(path.join(dir, "e.js"), `export * from "../../../src/workbench/pull-requests/auto-fix.ts"; export * from "@/workbench/lib/autoFixMessage.js"; export { promptEntries } from "@/workbench/lib/promptHistory.js"; export { renderConversation } from "../../../src/workbench/export.ts";`);
  await build({ entryPoints: [path.join(dir, "e.js")], bundle: true, platform: "node", format: "esm", packages: "external", outfile: path.join(dir, "e.mjs"), logLevel: "error", alias: { "@": src } });
  mod = await import(pathToFileURL(path.join(dir, "e.mjs")).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const pr = { prNumber: 7, prUrl: "https://github.com/a/b/pull/7", headBranch: "x" };
test("both kinds of request are recognised, with what they are about", () => {
  assert.deepEqual(mod.autoFixRequest(mod.buildCiFixRequest(pr, [{ name: 'lint "strict" <b>' }, { name: "构建" }]).message), { kind: "ci", pr: 7, names: ['lint "strict" <b>', "构建"] });
  const review = (author, body) => ({ id: 1, author, authorAssociation: "MEMBER", body, path: "a.js", line: 3 });
  assert.deepEqual(mod.autoFixRequest(mod.buildReviewFixRequest(pr, [review("ann", 'x\n- name: "no"'), review("bob", "y"), review("ann", "z")]).message), { kind: "review", pr: 7, names: ["ann", "bob"] });
});
test("what the user writes stays a message of the user", () => {
  for (const text of ["", null, "Auto-fix request for pull request #7", `look: ${mod.buildCiFixRequest(pr, [{ name: "ci" }]).message}`, "[Fluxgate automation] hello"]) assert.equal(mod.autoFixRequest(text), null);
});
test("Up in the message box and the export leave it out of the user's words", () => {
  const text = mod.buildCiFixRequest(pr, [{ name: "ci" }]).message;
  assert.deepEqual(mod.promptEntries([{ type: "user", text: "mine" }, { type: "user", text, autoFix: mod.autoFixRequest(text) }]), ["mine"]);
  const say = (id, words) => ({ kind: "message.user", seq: id, payload: { messageId: `m${id}`, text: words, attachments: [] } });
  const out = mod.renderConversation({ title: "T", cwd: "C:/x", createdAt: "now" }, [say(1, "mine"), say(2, text)]);
  assert.match(out, /## User\n\nmine\n\n## Fluxgate\n\n\[Fluxgate automation\]/);
});
