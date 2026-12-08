#!/usr/bin/env node
/**
 * Mechanical source recovery for Fluxgate Agent's esbuild artifacts.
 *
 * The extracted `split` tree is the authoritative, read-only input.  Each
 * file contains the code behind an esbuild module marker; backend files also
 * retain __esm initializers.  This program turns those artifacts into one
 * source file per original path, makes application symbol dependencies
 * explicit, and emits an auditable module report.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const repo = path.resolve(import.meta.dirname, "../..");
const extract = path.join("F:", "trans", "_trans" + "_extract");
// Source brand spelled indirectly so repository-wide renames cannot rewrite this table
// (an earlier global rename turned it into identity rules).  The remaining generic
// "Trans" -> "Fluxgate" rules (strings, identifiers, header, tool prefix) live in
// tools/rebrand.mjs; run it, then tools/fix-imports.mjs, after regenerating.
const T = "Tr" + "ans", t = "tr" + "ans";
const re = (s, flags = "g") => new RegExp(s, flags);
const BRAND_REPLACEMENTS = [
  [re(`${T} Agent`), "Fluxgate Agent"], [re(`${t}_agent`), "fluxgate_agent"],
  [re(`${t}-agent`), "fluxgate-agent"], [re(`${T}86`), "Fluxgate"], [re(`${t}86\\.com`), "fluxgate.example"],
  [re(`${T.toUpperCase()}_`), "FLUXGATE_"], [re(`${T}DramaStudio`), "FluxgateAgent"], [re(`${T}Studio`), "FluxgateAgent"],
  [re(`${t}-login`), "fluxgate-login"], [re(`${T}AgentLogin`), "FluxgateAgentLogin"],
  [re(`${t}-drama-studio-desktop`), "fluxgate-agent-desktop"], [re(`com\\.${t}\\.drama\\.studio`), "com.fluxgate.agent"]
];
const targets = [
  { name: "desktop-main", input: path.join(extract, "split/main/src"), output: path.join(repo, "apps/desktop/src"), entry: "main.ts" },
  { name: "desktop-preload", input: path.join(extract, "split/preload/src"), output: path.join(repo, "apps/desktop/src"), entry: "preload.ts" },
  { name: "backend", input: path.join(extract, "split/backend/backend/src"), output: path.join(repo, "apps/backend/src"), entry: "index.ts" }
];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
function unwrapEsm(raw) {
  const source = ts.createSourceFile("wrapped.js", raw, ts.ScriptTarget.ESNext, true, ts.ScriptKind.JS);
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const decls = statement.declarationList.declarations;
    const index = decls.findIndex((decl) => ts.isIdentifier(decl.name) && decl.initializer && ts.isCallExpression(decl.initializer) &&
      ts.isIdentifier(decl.initializer.expression) && decl.initializer.expression.text === "__esm");
    if (index < 0) continue;
    const call = decls[index].initializer;
    const object = call.arguments[0];
    if (!object || !ts.isObjectLiteralExpression(object) || object.properties.length !== 1) continue;
    const property = object.properties[0];
    if (!ts.isMethodDeclaration(property) || !property.body) continue;
    const names = decls.slice(0, index).flatMap((decl) => ts.isIdentifier(decl.name) ? [decl.name.text] : []);
    let body = raw.slice(property.body.getStart(source) + 1, property.body.end - 1)
    .replace(/^\s*["']use strict["'];?/m, "")
    .replace(/^\s*init_[A-Za-z0-9_$]+\(\);?\s*$/gm, "");
    return `${raw.slice(0, statement.getStart(source))}${names.length ? `let ${names.join(", ")};\n` : ""}${body}\n${raw.slice(statement.end)}`;
  }
  return raw;
}
function fluxgatePath(file) {
  // integration/<brand>.ts, <brand>-crypto.ts, <brand>-workbench-key.ts, <brand>-site.ts, <brand>-media.ts ...
  return file.replace(re(`(^|[/-])${t}(?=[-./])`), "$1fluxgate");
}
function normalizeEsbuildScaffolding(code) {
  // CJS entrypoint export glue is an artifact of esbuild, not source code.
  code = code.replace(/\n?var\s+\w+_exports\s*=\s*\{\};\s*\n__export\([\s\S]*?\);\s*\nmodule\.exports\s*=\s*__toCommonJS\([^\n]+\);?/g, "");
  // The original dependency references are retained as real ESM imports.
  code = code.replace(/^\s*var\s+([A-Za-z_$][\w$]*)\s*=\s*__toESM\(require\((['"])([^'"]+)\2\)\);?\s*$/gm,
    (_m, local, _quote, specifier) => `import * as ${local} from ${JSON.stringify(specifier)};`);
  code = code.replace(/^\s*var\s+([A-Za-z_$][\w$]*)\s*=\s*require\((['"])([^'"]+)\2\);?\s*$/gm,
    (_m, local, _quote, specifier) => `import * as ${local} from ${JSON.stringify(specifier)};`);
  // ESM initializers are replaced by normal ESM dependency evaluation.
  code = code.replace(/^\s*init_[A-Za-z0-9_$]+\(\);?\s*$/gm, "");
  return code;
}
function rebrand(code) {
  let out = code;
  for (const [from, to] of BRAND_REPLACEMENTS) out = out.replace(from, to);
  // Gateway resolution is deliberately config based, including the legacy
  // constant recovered from the bundle.
  out = out.replace(/\bFLUXGATE_SITE_ORIGIN\b/g, "FLUXGATE_SITE_ORIGIN");
  out = out.replace(/\bFLUXGATE_PURCHASE_URL\b/g, "FLUXGATE_PURCHASE_URL");
  return out;
}
function declarations(code, fileName) {
  const source = ts.createSourceFile(fileName, code, ts.ScriptTarget.ESNext, true, ts.ScriptKind.TS);
  const names = new Set(), imported = new Set();
  const binding = (node) => {
    if (ts.isIdentifier(node)) names.add(node.text);
    else if (ts.isObjectBindingPattern(node) || ts.isArrayBindingPattern(node)) for (const e of node.elements) if (ts.isBindingElement(e)) binding(e.name);
  };
  for (const node of source.statements) {
    if (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isEnumDeclaration(node) || ts.isModuleDeclaration(node)) { if (node.name && ts.isIdentifier(node.name)) names.add(node.name.text); }
    if (ts.isVariableStatement(node)) for (const d of node.declarationList.declarations) binding(d.name);
    if (ts.isImportDeclaration(node) && node.importClause) {
      if (node.importClause.name) imported.add(node.importClause.name.text);
      const b = node.importClause.namedBindings;
      if (b && ts.isNamespaceImport(b)) imported.add(b.name.text);
      if (b && ts.isNamedImports(b)) for (const e of b.elements) imported.add(e.name.text);
    }
  }
  return { source, names, imported };
}
function referencedIdentifiers(source) {
  const used = new Set();
  function visit(node) {
    if (ts.isIdentifier(node)) {
      const p = node.parent;
      const property = (ts.isPropertyAccessExpression(p) && p.name === node) ||
        (ts.isPropertyAssignment(p) && p.name === node) ||
        (ts.isPropertyDeclaration(p) && p.name === node) ||
        (ts.isMethodDeclaration(p) && p.name === node) ||
        (ts.isImportSpecifier(p) || ts.isExportSpecifier(p));
      if (!property) used.add(node.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return used;
}
function modulePath(from, to) {
  let p = path.relative(path.dirname(from), to).replaceAll("\\", "/").replace(/\.(ts|tsx|js|json)$/, "");
  return p.startsWith(".") ? p : `./${p}`;
}
function chooseOwner(from, candidates) {
  return [...candidates].sort((a, b) => {
    const da = path.relative(path.dirname(from), path.dirname(a)).split(path.sep).length;
    const db = path.relative(path.dirname(from), path.dirname(b)).split(path.sep).length;
    return da - db || a.localeCompare(b);
  })[0];
}
function recover(target) {
  const files = walk(target.input).filter((f) => f.endsWith(".bundled.txt"));
  // Remove only superseded Pass-1 paths; never clean arbitrary user files.
  for (const input of files) {
    const rel = path.relative(target.input, input).replace(/\.bundled\.txt$/, "").replaceAll("\\", "/");
    const oldOutput = path.join(target.output, rel).replace(/\.(js|json)$/, ".ts");
    const renamedOutput = path.join(target.output, fluxgatePath(rel)).replace(/\.(js|json)$/, ".ts");
    if (oldOutput !== renamedOutput && fs.existsSync(oldOutput)) fs.rmSync(oldOutput, { force: true });
    const rawJsonOutput = path.join(target.output, rel);
    if (rawJsonOutput.endsWith(".json") && fs.existsSync(rawJsonOutput)) fs.rmSync(rawJsonOutput, { force: true });
  }
  if (target.name === "desktop-main") {
    const legacyDumps = path.join(target.output, "recovered");
    if (fs.existsSync(legacyDumps)) fs.rmSync(legacyDumps, { recursive: true, force: true });
  }
  const modules = files.map((input) => {
    const rel = path.relative(target.input, input).replace(/\.bundled\.txt$/, "").replaceAll("\\", "/");
    // These bundle "json modules" are executable esbuild wrappers rather
    // than JSON text, so keep their faithful representation as TypeScript.
    const output = path.join(target.output, fluxgatePath(rel)).replace(/\.(js|json)$/, ".ts");
    let code = normalizeEsbuildScaffolding(rebrand(unwrapEsm(fs.readFileSync(input, "utf8"))));
    const info = declarations(code, output);
    return { input, rel, output, code, ...info };
  });
  const owners = new Map();
  for (const mod of modules) for (const name of mod.names) {
    if (!owners.has(name)) owners.set(name, new Set());
    owners.get(name).add(mod.output);
  }
  const report = [];
  for (const mod of modules) {
    const byOwner = new Map();
    for (const name of referencedIdentifiers(mod.source)) {
      if (mod.names.has(name) || mod.imported.has(name)) continue;
      const candidates = owners.get(name);
      if (!candidates) continue;
      const owner = chooseOwner(mod.output, [...candidates].filter((x) => x !== mod.output));
      if (!owner) continue;
      if (!byOwner.has(owner)) byOwner.set(owner, new Set());
      byOwner.get(owner).add(name);
    }
    const imports = [...byOwner].sort(([a], [b]) => a.localeCompare(b)).map(([owner, names]) =>
      `import { ${[...names].sort().join(", ")} } from ${JSON.stringify(modulePath(mod.output, owner))};`).join("\n");
    const exports = [...mod.names].filter((n) => !mod.imported.has(n)).sort();
    const header = "// Recovered mechanically from the shipped esbuild artifact.\n// @ts-nocheck\n";
    const body = `${header}${imports}${imports ? "\n\n" : ""}${mod.code.trim()}\n${exports.length ? `\nexport { ${exports.join(", ")} };\n` : ""}`;
    fs.mkdirSync(path.dirname(mod.output), { recursive: true });
    fs.writeFileSync(mod.output, body);
    report.push({ target: target.name, source: mod.rel, output: path.relative(repo, mod.output).replaceAll("\\", "/"), exports: exports.length, imports: [...byOwner].length });
  }
  return report;
}

const all = targets.flatMap(recover);
fs.mkdirSync(path.join(repo, "docs"), { recursive: true });
fs.writeFileSync(path.join(repo, "docs", "generated-module-table.json"), JSON.stringify(all, null, 2) + "\n");
const summary = targets.map((t) => `${t.name}: ${all.filter((x) => x.target === t.name).length}`).join("\n");
console.log(`Recovered ${all.length} modules.\n${summary}`);
