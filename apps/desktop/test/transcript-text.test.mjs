// What the transcript makes of text: colours of code, formulas, edits, and the find bar (apps/frontend/src/workbench/lib).
import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const src = fileURLToPath(new URL("../../frontend/src", import.meta.url));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fluxgate-transcript-"));
after(() => fs.rmSync(dir, { recursive: true, force: true }));
await build({
  stdin: {
    contents: ["workbench/lib/highlight.js", "workbench/lib/math.js", "workbench/lib/toolDiff.js", "workbench/lib/findInTranscript.js", "shared/lib/toolSummaries.js"].map((f) => `export * from "@/${f}";`).join("\n") + '\nexport { highlightCode, markdownToHtml, markdownToText } from "@/vendor/codemirror.js";',
    resolveDir: src
  },
  bundle: true, splitting: true, outdir: dir, entryNames: "lib", outExtension: { ".js": ".mjs" }, format: "esm", platform: "node", alias: { "@": src }, logLevel: "error", define: { "import.meta.env": "{}" }
});
const lib = await import(pathToFileURL(path.join(dir, "lib.mjs")));
const { changedParts, createFinder, decorateHunk, fn_M2e, foldText, formulaAt, highlightCode, highlightLines, languageOfFile, markParts, markdownToHtml, markdownToText, numberedHunks, splitHighlightedLines, texToMathml } = lib;
const classes = (html) => new Set([...html.matchAll(/class="(tok-[\w-]+)/g)].map((m) => m[1]));
const plain = (html) => html.replace(/<[^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

const SAMPLES = {
  bash: 'for f in *.log; do echo "$f <b>" # done\ndone', powershell: 'Get-ChildItem -Path $env:TEMP | Where-Object { $_.Name -eq "<b>" } # x', diff: "@@ -1 +1 @@\n-old <b>\n+new", yaml: 'name: "<b>" # c\non: true\nn: 12', sql: "SELECT '<b>', 1 FROM t -- c", go: 'func main() { fmt.Println("<b>", 1) } // c', rust: 'fn main() { let x = 1; println!("<b>"); } // c', java: 'public class A { String s = "<b>"; } // c', c: '#include <b>\nint main(void) { return 0; } /* c */', cpp: 'template<typename T> class A { int b = 1; }; // "<b>"', toml: '[a]\nb = "<b>" # c', csharp: 'using System; class A { string s = "<b>"; } // c', php: '<?php echo "<b>"; $x = 1; // c', ruby: 'def a; puts "<b>"; end # c', dockerfile: 'FROM node:22 AS b\nRUN echo "<b>" # c'
};
test("code: every language has colours, keeps its text and is escaped", () => {
  for (const [language, code] of Object.entries(SAMPLES)) {
    const html = highlightCode(code, language);
    assert.ok(classes(html).size >= 2, `${language}: ${html}`);
    assert.equal(plain(html), code, language);
    assert.ok(!/<b>/.test(html), language);
  }
  for (const [alias, language] of [["sh", "bash"], ["ps1", "powershell"], ["yml", "yaml"], ["golang", "go"], ["rs", "rust"], ["c++", "cpp"], ["cs", "csharp"], ["rb", "ruby"]]) assert.equal(highlightCode(SAMPLES[language], alias), highlightCode(SAMPLES[language], language), alias);
});
test("code: unknown languages and very long code stay plain", () => {
  assert.equal(highlightCode("a <b> & 1", "brainfuck"), "a &lt;b&gt; &amp; 1");
  assert.equal(classes(highlightCode("echo 1 # x\n".repeat(5000), "bash")).size, 0);
});
test("code: no input makes the colours slow", () => {
  const slow = [];
  for (const language of [...Object.keys(SAMPLES), "ini", "makefile", "lua", "kotlin", "swift", "batch"]) for (const part of [" ", "-", "- ", "#[", "$(", '"', "'", "/*", "a", "<<", "\\", "=", "[", "{", "`", "\n ", "@", "1."]) {
    const t = performance.now();
    highlightCode(part.repeat(Math.floor(39_000 / part.length)), language);
    const ms = performance.now() - t;
    if (ms > 400) slow.push(`${language} ${JSON.stringify(part)} ${Math.round(ms)} ms`);
  }
  assert.deepEqual(slow, []);
});
test("code: lines keep their colours across a break", () => {
  assert.deepEqual(splitHighlightedLines('<span class="a">x\ny</span>z'), ['<span class="a">x</span>', '<span class="a">y</span>z']);
  const lines = highlightLines(["/* a", "b */ int x;"], languageOfFile("a.c"), highlightCode);
  assert.ok(lines[1].startsWith('<span class="tok-comment">b */</span>'), lines[1]);
});

test("formulas are drawn, prices and variables are not", () => {
  const html = (text) => markdownToHtml(text);
  assert.match(html("so $E=mc^2$ holds"), /<span class="wb-math" data-tex="\$?E=mc\^2/);
  assert.match(html("\n$$\n\\frac{a}{b}\n$$\n"), /wb-math is-block[\s\S]*<mfrac>/);
  assert.match(html("\\(x_1\\) and \\[y\\]"), /<msub>/);
  for (const text of ["it costs $5 and $10", "$HOME and $PATH", "echo $HOME/$USER", "$$\\frac{a}{b", "a $x", "`$x$`", "```\n$x$\n```", "\\$x\\$"]) assert.ok(!html(text).includes("wb-math"), text);
  assert.match(html("`$x$`"), /<code>\$x\$<\/code>/);
  assert.equal(formulaAt("$5 and $10"), null);
});
test("formulas: unknown TeX is shown as it was written, and nothing in it is markup", () => {
  assert.equal(texToMathml("\\foo{x}", false), null);
  assert.match(markdownToHtml("$\\foo<b>x</b>$"), /<code class="wb-math-source"/);
  assert.ok(!markdownToHtml('$a<img src=x onerror="1">$').includes("<img"));
});

const hunk = { oldStart: 41, newStart: 41, lines: [" const a = 1;", "-const total = count + 1;", "+const total = count + 2;", " <script>", "\\ No newline at end of file"] };
test("edits: line numbers of the file, changed words, escaped text", () => {
  const [{ lines }] = numberedHunks([hunk]);
  assert.deepEqual(lines.map((l) => [l.type, l.oldLine, l.newLine]), [["same", 41, 41], ["remove", 42, undefined], ["add", undefined, 42], ["same", 43, 43]]);
  const shown = decorateHunk(lines, "a.go", highlightCode);
  assert.match(shown[1].html, /<span class="is-changed">1<\/span>/);
  assert.match(shown[2].html, /<span class="is-changed">2<\/span>/);
  assert.ok(classes(shown[0].html).size >= 1 && !shown[3].html.includes("<script>"));
  assert.deepEqual(shown.map((l) => plain(l.html)), lines.map((l) => l.text));
  assert.equal(changedParts("completely different", "nothing(in) = common"), null);
  assert.equal(markParts('a&lt;<span class="t">bc</span>', [[1, 3]]), 'a<span class="is-changed">&lt;</span><span class="t"><span class="is-changed">b</span>c</span>');
});
test("edits: the engine's patch wins over the input; a new file is content", () => {
  const input = { file_path: "/a.go", old_string: "x", new_string: "y" };
  assert.equal(fn_M2e({ name: "Edit", input, result: { content: "", diff: [hunk] } }).hunks[0].lines[1].oldLine, 42);
  assert.equal(fn_M2e({ name: "Edit", input, result: null }).hunks[0].lines[0].oldLine, undefined);
  assert.equal(fn_M2e({ name: "Write", input: { file_path: "/a.go", content: "x" }, result: { content: "", diff: [hunk] } }).type, "diff");
  assert.equal(fn_M2e({ name: "Write", input: { file_path: "/a.go", content: "x" }, result: { content: "", diff: null } }).type, "content");
});

test("find: words as they are shown, in every kind of row", () => {
  assert.equal(foldText("İ A\nb").length, "İ A\nb".length);
  assert.equal(markdownToText("**Bo**ld `code` [link](https://hidden.example)\n\n- one\n- two & <"), "Bold code link\0one\0two & <");
  const user = { type: "user", id: "u", text: "Needle and needle" }, reply = { type: "assistant", id: "a", text: "a **nee**dle" };
  const tool = { type: "tool", id: "t", name: "Bash", status: "ok", input: { command: "echo needle" }, result: { content: "needle\n[image]", images: [{}] } };
  const rows = [{ kind: "item", item: user }, { kind: "group", tools: [tool] }, { kind: "item", item: reply }, { kind: "item", item: { type: "turn", id: "x" } }];
  const found = createFinder().matches(rows, "NEEDLE");
  assert.deepEqual(found.filter((m) => m.id !== "t").map((m) => [m.id, m.nth]), [["u", 0], ["u", 1], ["a", 0]]);
  assert.ok(found.some((m) => m.id === "t" && m.open));
  assert.equal(createFinder().matches(rows, "[image]").length, 0);
  assert.equal(createFinder().matches(rows, "hidden").length, 0);
});
test("find: a long conversation is searched quickly while typing", () => {
  const rows = Array.from({ length: 5000 }, (_, i) => ({ kind: "item", item: { type: "assistant", id: String(i), text: `**Reply ${i}** with \`code\` and a [link](https://e.com)\n\n- one\n- two ${"words ".repeat(60)}` } }));
  const finder = createFinder();
  finder.matches(rows, "re");
  const t = performance.now();
  assert.equal(finder.matches(rows, "reply 4999").length, 1);
  assert.ok(performance.now() - t < 200);
});
