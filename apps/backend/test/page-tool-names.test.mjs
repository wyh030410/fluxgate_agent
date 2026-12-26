// The app's own browser tools have names in the conversation and on the cards, in both languages.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const src = path.resolve("../frontend/src"), backend = path.resolve("src");
let tools, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/page-tool-names-"));
  const { build } = await import("esbuild");
  await build({ entryPoints: [path.join(src, "workbench/lib/pageTools.ts")], bundle: true, format: "esm", outfile: path.join(dir, "tools.mjs"), logLevel: "error" });
  tools = await import(pathToFileURL(path.join(dir, "tools.mjs")).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const translate = async (locale) => {
  const text = JSON.parse(await readFile(path.join(src, `locales/parts/workbench-chat.${locale}.json`), "utf8"));
  return (key) => key.split(".").reduce((at, part) => at?.[part], text) ?? `no text: ${key}`;
};

test("what a call does and with what", () => {
  for (const [name, input, verb, detail] of [
    ["mcp__fluxgate_preview__preview_navigate", { url: "https://a.example/x" }, "open", "https://a.example/x"],
    ["mcp__fluxgate_preview__preview_navigate", { url: "reload" }, "reload", ""],
    ["mcp__fluxgate_preview__preview_snapshot", {}, "read", ""],
    ["mcp__fluxgate_preview__preview_click", { selector: "#pay" }, "click", "#pay"],
    ["mcp__fluxgate_preview__preview_click", { ref: "e12" }, "click", ""],
    ["mcp__fluxgate_preview__preview_resize", { width: 400, height: 800 }, "resize", "400×800"],
    ["mcp__fluxgate_preview__preview_start", { name: "web" }, "start", "web"],
    ["mcp__fluxgate-browser__navigate", { url: "back" }, "back", ""]
  ]) assert.deepEqual(tools.pageTool(name, input), { verb, detail }, `${name} ${JSON.stringify(input)}`);
  for (const other of ["Bash", "mcp__other__preview_navigate", "mcp__fluxgate_preview__preview_constructor", "mcp__fluxgate_preview__preview_made_up", null, undefined]) assert.equal(tools.pageTool(other, {}), null);
});

test("every browser tool the app offers has a name in both languages", async () => {
  // The tools are declared in these; other words that begin with preview_ are error codes.
  const names = new Set();
  for (const file of ["mcp-tools", "page-tools", "page-actions"]) {
    const text = await readFile(path.join(backend, `workbench/preview-servers/${file}.ts`), "utf8").catch(() => "");
    for (const [, name] of text.matchAll(/"(preview_[a-z_]+)"/g)) names.add(`mcp__fluxgate_preview__${name}`);
  }
  const extension = /MCP_TOOL_NAMES = (\[[^\]]+\])/.exec(await readFile(path.join(backend, "workbench/chrome/mcp.ts"), "utf8"));
  for (const name of JSON.parse(extension[1])) names.add(`mcp__fluxgate-browser__${name}`);
  const offered = [...names];
  assert.ok(offered.length >= 25, offered.join());
  for (const locale of ["zh", "en"]) {
    const t = await translate(locale);
    for (const name of offered) for (const active of [false, true]) {
      const label = tools.pageToolLabel(name, t, {}, active);
      assert.ok(label && !/no text|preview_/.test(label), `${locale} ${name}: ${label}`);
    }
  }
});
