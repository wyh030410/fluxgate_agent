// Lists unresolved identifiers (TS 2304/2552/2580/2662...) per module, ignoring @ts-nocheck.
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
export function freeIdentifiers(roots, { lib = ["lib.es2023.d.ts", "lib.dom.d.ts"] } = {}) {
  const files = roots.flatMap((r) => walk(r)).filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts") || f.endsWith("electron.d.ts"));
  const options = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    allowJs: false, noEmit: true, skipLibCheck: true, types: ["node"], lib, noResolve: false, strict: false, checkJs: false };
  const host = ts.createCompilerHost(options);
  const orig = host.getSourceFile;
  host.getSourceFile = (fileName, lv, onErr, sc) => {
    const norm = path.resolve(fileName);
    if (files.includes(norm)) {
      const text = fs.readFileSync(norm, "utf8").replace(/\/\/\s*@ts-nocheck/g, "// ts-nocheck-disabled");
      return ts.createSourceFile(fileName, text, lv);
    }
    return orig(fileName, lv, onErr, sc);
  };
  const program = ts.createProgram(files, options, host);
  const result = new Map();
  for (const sf of program.getSourceFiles()) {
    const norm = path.resolve(sf.fileName);
    if (!files.includes(norm)) continue;
    const set = new Set();
    for (const d of program.getSemanticDiagnostics(sf)) {
      if (![2304, 2552, 2580, 2582, 2591, 2663, 2686, 2749, 18004].includes(d.code)) continue;
      const name = sf.text.slice(d.start, d.start + d.length);
      if (/^[A-Za-z_$][\w$]*$/.test(name)) set.add(name);
    }
    result.set(norm, set);
  }
  return result;
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.resolve(dir, e.name)]);
}
if (process.argv[1] && process.argv[1].endsWith("free-idents.mjs")) {
  const roots = process.argv.slice(2);
  const r = freeIdentifiers(roots);
  const counts = new Map();
  let total = 0;
  for (const [f, s] of r) for (const n of s) { counts.set(n, (counts.get(n) || 0) + 1); total++; }
  console.log("modules with free idents:", [...r].filter(([, s]) => s.size).length, "total refs:", total, "distinct:", counts.size);
  console.log([...counts].sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n}:${c}`).join(" "));
}
