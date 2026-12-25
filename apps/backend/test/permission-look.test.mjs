// What the permission screens say about a rule and about a request: "always allow" must not promise more than it stores.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const src = path.resolve("../frontend/src");
let words, look, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/permission-look-"));
  const { build } = await import("esbuild");
  await build({ entryPoints: { words: path.join(src, "shared/lib/ruleWords.ts"), look: path.join(src, "workbench/lib/permissionLook.ts") }, bundle: true, format: "esm", outdir: dir, outExtension: { ".js": ".mjs" }, logLevel: "error" });
  words = (await import(pathToFileURL(path.join(dir, "words.mjs")).href)).ruleWords;
  look = await import(pathToFileURL(path.join(dir, "look.mjs")).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("a rule in words", () => {
  for (const [rule, key, part] of [
    ["PowerShell(New-Item made.txt)", "exact", { text: "New-Item made.txt" }],
    ["Bash(node -e 'a(b)')", "exact", { text: "node -e 'a(b)'" }],
    ["Bash(echo one\necho two)", "exact", { text: "echo one\necho two" }],
    ["Bash(npm test:*)", "prefix", { text: "npm test" }],
    ["Bash(npm run *)", "pattern", { text: "npm run *" }],
    ["Bash", "allCommands", { tool: "Bash" }],
    ["PowerShell(*)", "allCommands", { tool: "PowerShell" }],
    ["WebFetch(domain:example.com)", "domain", { text: "example.com" }],
    ["Edit(docs/**)", "path", { tool: "Edit", text: "docs/**" }],
    ["WebSearch", "tool", { tool: "WebSearch" }],
    ["Skill(review)", "other", { tool: "Skill", text: "review" }],
    ["mcp__files__read_all", "mcpTool", { server: "files", tool: "read_all" }],
    ["mcp__files", "mcpServer", { server: "files" }],
    ["mcp__files__*", "mcpServer", { server: "files" }]
  ]) {
    const got = words(rule);
    assert.equal(got.key, key, rule);
    for (const [name, value] of Object.entries(part)) assert.equal(got[name], value, rule);
  }
});

test("the kind and the risk of a request", () => {
  const kind = (toolName) => look.permissionKind({ toolName });
  assert.deepEqual(["Bash", "PowerShell", "Write", "Read", "Grep", "WebFetch", "WebSearch", "mcp__a__b", "mcp__fluxgate_preview__preview_start", "mcp__fluxgate-browser__click", "mcp__fluxgate-computer__click", "Other", undefined].map(kind),
    ["command", "command", "edit", "read", "search", "web", "search", "tool", "preview", "site", "computer", "tool", "tool"]);
  assert.equal(look.riskMark({ toolName: "Bash", risk: "dangerous" }), "dangerous");
  assert.equal(look.riskMark({ toolName: "Read", risk: "outside_workspace" }), "outside");
  assert.equal(look.riskMark({ toolName: "Edit", risk: "normal" }), "normal");
  // Nobody examined these, so the card does not call them ordinary.
  for (const toolName of ["mcp__a__b", "WebFetch", "Other"]) assert.equal(look.riskMark({ toolName, risk: "normal" }), null, toolName);
  assert.equal(look.shortToolName("mcp__files__read__all"), "read__all");
  assert.equal(look.shortToolName("mcp__files"), "mcp__files");
});

test("what a tool is called with is told, without what the card shows already", () => {
  const input = { text: "two\nlines", path: "C:/a.txt", n: 0, on: false, list: [1], empty: "", none: null };
  assert.deepEqual(look.requestArguments(input, ["C:/a.txt", null]), [
    { name: "text", value: "two\nlines" }, { name: "n", value: "0" }, { name: "on", value: "false" }, { name: "list", value: "[\n  1\n]" }
  ]);
  for (const nothing of [null, undefined, "text", [1], {}]) assert.deepEqual(look.requestArguments(nothing, []), []);
});

test("every wording exists in both languages", async () => {
  for (const lang of ["zh", "en"]) {
    const texts = JSON.parse(await readFile(path.join(src, `locales/parts/workbench-approval.${lang}.json`), "utf8")).workbenchApproval;
    for (const key of ["exact", "prefix", "pattern", "allCommands", "domain", "path", "tool", "mcpTool", "mcpServer", "other"]) assert.ok(texts.what[key], `${lang} what.${key}`);
    for (const key of ["edit", "write", "read", "find", "web", "webSearch"]) assert.ok(texts.ask[key], `${lang} ask.${key}`);
    for (const key of ["normal", "outside", "dangerous"]) assert.ok(texts.mark[key], `${lang} mark.${key}`);
  }
});
