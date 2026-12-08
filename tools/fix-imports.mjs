#!/usr/bin/env node
/**
 * Restores imports that tools/reconstruct dropped.
 *
 * Ground truth is the shipped esbuild output (read-only):
 *   F:\trans\_trans_extract\app\build\backend.mjs   (backend, ESM, deps inlined)
 *   F:\trans\_trans_extract\app\dist\main.js        (Electron main, CJS)
 *   F:\trans\_trans_extract\app\dist\preload.js     (Electron preload, CJS)
 *
 * esbuild keeps every top-level binding unique across a bundle, so a free
 * identifier in a reconstructed module names exactly one top-level binding
 * of the original bundle.  We find which `// path` section declares it:
 *   - an application module  -> relative import (and export it there);
 *   - node_modules/<pkg>/... -> package import; the public subpath and export
 *     name are found by probing the installed package's `exports` entries.
 * esbuild runtime patterns are rewritten back to source form:
 *   - Promise.resolve().then(() => (init_x(), x_exports))  -> import("<spec>")
 *   - __toESM(require_x(), 1)                              -> import * as ns
 * then namespace objects (`var x_exports = {}; __export(x_exports, …)`) that
 * are no longer referenced are removed.
 *
 * Free identifiers come from the TypeScript checker ("Cannot find name"),
 * evaluated with @ts-nocheck disabled.  The tool iterates until no
 * resolvable free identifier remains and prints what is left.
 *
 * Usage: node tools/fix-imports.mjs [--dry]
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import * as acorn from "acorn";
import { freeIdentifiers } from "./fix-imports/free-idents.mjs";

const repo = path.resolve(import.meta.dirname, "..");
const extract = path.join("F:", "trans", "_trans_extract", "app");
const DRY = process.argv.includes("--dry");

const backendSrc = path.join(repo, "apps/backend/src");
const desktopSrc = path.join(repo, "apps/desktop/src");
const TARGETS = [
  { name: "backend", src: backendSrc, pkgDir: path.join(repo, "apps/backend"), bundles: [path.join(extract, "build/backend.mjs")],
    appSections: [["../backend/src/", backendSrc]] },
  { name: "desktop", src: desktopSrc, pkgDir: path.join(repo, "apps/desktop"),
    bundles: [path.join(extract, "dist/main.js"), path.join(extract, "dist/preload.js")],
    appSections: [["src/", desktopSrc], ["../backend/src/", backendSrc]] }
];

/** Names whose public export differs from the esbuild binding and cannot be probed. */
const OVERRIDES = {
  external_exports: { pkg: "zod", spec: "zod", exportName: "z" },
  v4_default: { pkg: "uuid", spec: "uuid", exportName: "v4" }
};
/** esbuild `define` constants: provided by the build, never imported. */
const IGNORE = /^define_[A-Z0-9_]+_default$/;

// ---------------------------------------------------------------- bundle index
const bundleCache = new Map();
function bundleIndex(file) {
  if (bundleCache.has(file)) return bundleCache.get(file);
  const src = fs.readFileSync(file, "utf8");
  const markers = [];
  const re = /^\/\/ (\S.*)$/gm;
  let m;
  while ((m = re.exec(src))) markers.push([m.index, m[1]]);
  const ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: file.endsWith(".mjs") ? "module" : "script",
    allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true });
  const sectionAt = (pos) => {
    let lo = 0, hi = markers.length - 1, r = null;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (markers[mid][0] <= pos) { r = markers[mid][1]; lo = mid + 1; } else hi = mid - 1; }
    return r;
  };
  const defs = new Map();
  const add = (n, pos) => { if (!defs.has(n)) defs.set(n, sectionAt(pos)); };
  const pat = (p, pos) => {
    if (!p) return;
    if (p.type === "Identifier") add(p.name, pos);
    else if (p.type === "ObjectPattern") p.properties.forEach((q) => pat(q.value || q.argument, pos));
    else if (p.type === "ArrayPattern") p.elements.forEach((q) => pat(q, pos));
    else if (p.type === "RestElement") pat(p.argument, pos);
    else if (p.type === "AssignmentPattern") pat(p.left, pos);
  };
  for (const s of ast.body) {
    if (s.type === "VariableDeclaration") s.declarations.forEach((d) => pat(d.id, d.start));
    else if ((s.type === "FunctionDeclaration" || s.type === "ClassDeclaration") && s.id) add(s.id.name, s.start);
  }
  const idx = { defs };
  bundleCache.set(file, idx);
  return idx;
}
function defineSection(target, name) {
  for (const b of target.bundles) {
    const s = bundleIndex(b).defs.get(name);
    if (s !== undefined) return s;
  }
  return undefined;
}

// ------------------------------------------------------------ section mapping
function fluxgateRename(rel) {
  return rel.replace(/(^|[\/-])trans(?=[-.\/])/g, "$1fluxgate");
}
function appFileForSection(target, section) {
  for (const [prefix, root] of target.appSections) {
    if (!section.startsWith(prefix)) continue;
    const rel = section.slice(prefix.length).replace(/\.(js|json|mjs)$/, ".ts");
    for (const cand of [fluxgateRename(rel), rel]) {
      const full = path.join(root, cand);
      if (fs.existsSync(full)) return full;
    }
    throw new Error(`section ${section} has no reconstructed file`);
  }
  return null;
}
function packageOfSection(section) {
  const m = /node_modules\/((?:@[^/]+\/)?[^/]+)\/(.*)$/.exec(section || "");
  return m ? { pkg: m[1], file: m[2] } : null;
}

// --------------------------------------------------------- package probing
const probeCache = new Map();
async function packageEntries(target, pkg) {
  const key = `${target.pkgDir}|${pkg}`;
  if (probeCache.has(key)) return probeCache.get(key);
  const req = createRequire(path.join(target.pkgDir, "package.json"));
  let pkgJsonPath;
  try { pkgJsonPath = req.resolve(`${pkg}/package.json`); }
  catch { pkgJsonPath = findPkgJson(target.pkgDir, pkg); }
  if (!pkgJsonPath) throw new Error(`package ${pkg} is not installed (add it to ${path.relative(repo, target.pkgDir)}/package.json)`);
  const pj = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
  let subpaths = ["."];
  if (pj.exports && typeof pj.exports === "object" && Object.keys(pj.exports).some((k) => k.startsWith("."))) {
    subpaths = Object.keys(pj.exports).filter((k) => k.startsWith(".") && !k.includes("*") && !/\.(json|css|d\.ts)$/.test(k) && !k.endsWith("/"));
  }
  const entries = [];
  for (const sp of subpaths) {
    const spec = sp === "." ? pkg : `${pkg}/${sp.slice(2)}`;
    let file = null, keys = null;
    try { file = req.resolve(spec); } catch {}
    try {
      const url = import.meta.resolve ? null : null; void url;
      const resolved = resolveImport(target, spec);
      const mod = await import(resolved);
      keys = new Set(Object.keys(mod));
      if (mod.default && typeof mod.default === "object") keys.add("default");
    } catch { keys = null; }
    if (keys) entries.push({ spec, subpath: sp, file: file ? path.resolve(file) : null, keys });
  }
  const res = { dir: path.dirname(pkgJsonPath), entries };
  probeCache.set(key, res);
  return res;
}
function findPkgJson(from, pkg) {
  let dir = from;
  for (;;) {
    const p = path.join(dir, "node_modules", pkg, "package.json");
    if (fs.existsSync(p)) return p;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}
function resolveImport(target, spec) {
  // ESM resolution relative to the app package (handles "import" conditions).
  const parentUrl = pathToFileURL(path.join(target.pkgDir, "index.mjs")).href;
  try { return import.meta.resolve(spec, parentUrl); }
  catch { return pathToFileURL(createRequire(path.join(target.pkgDir, "package.json")).resolve(spec)).href; }
}
function tokens(s) { return new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)); }
async function resolvePackageBinding(target, name, section) {
  if (OVERRIDES[name]) return OVERRIDES[name];
  const info = packageOfSection(section);
  const { entries } = await packageEntries(target, info.pkg);
  const names = [...new Set([name, name.replace(/\d+$/, ""), name.replace(/_default$/, "")])].filter(Boolean);
  const secTokens = tokens(info.file);
  for (const exportName of names) {
    const hits = entries.filter((e) => e.keys.has(exportName));
    if (!hits.length) continue;
    hits.sort((a, b) => {
      if (a.subpath === ".") return -1;
      if (b.subpath === ".") return 1;
      const sa = [...tokens(a.subpath)].filter((t) => secTokens.has(t)).length;
      const sb = [...tokens(b.subpath)].filter((t) => secTokens.has(t)).length;
      return sb - sa || a.subpath.length - b.subpath.length;
    });
    return { pkg: info.pkg, spec: hits[0].spec, exportName };
  }
  throw new Error(`cannot find public export for ${name} (section ${section})`);
}
async function specForPackageFile(target, section) {
  const info = packageOfSection(section);
  const { dir, entries } = await packageEntries(target, info.pkg);
  const want = path.resolve(dir, info.file);
  const hit = entries.find((e) => e.file === want) || entries.find((e) => e.subpath === ".");
  return hit.spec;
}

// ------------------------------------------------------------- source edits
function relSpec(fromFile, toFile) {
  let p = path.relative(path.dirname(fromFile), toFile).replaceAll("\\", "/").replace(/\.(ts|tsx|js|mjs)$/, "");
  return p.startsWith(".") ? p : `./${p}`;
}
function parse(file, text) {
  return ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true, ts.ScriptKind.TS);
}
function applyEdits(text, edits) {
  edits.sort((a, b) => b.start - a.start || b.end - a.end);
  for (const e of edits) text = text.slice(0, e.start) + e.text + text.slice(e.end);
  return text;
}
/** All identifier nodes named `name` that are value references (not property names). */
function identifierRefs(sf, name) {
  const out = [];
  let declared = false;
  (function visit(node) {
    if (ts.isIdentifier(node) && node.text === name) {
      const p = node.parent;
      const isProp = (ts.isPropertyAccessExpression(p) && p.name === node) || (ts.isPropertyAssignment(p) && p.name === node) ||
        (ts.isPropertyDeclaration(p) && p.name === node) || (ts.isMethodDeclaration(p) && p.name === node) ||
        ((ts.isGetAccessor(p) || ts.isSetAccessor(p)) && p.name === node) || ts.isImportSpecifier(p) || ts.isExportSpecifier(p) ||
        (ts.isPropertySignature?.(p) && p.name === node) || ts.isQualifiedName(p) && p.right === node;
      const isDecl = ((ts.isVariableDeclaration(p) || ts.isParameter(p) || ts.isFunctionDeclaration(p) || ts.isClassDeclaration(p) ||
        ts.isBindingElement(p) || ts.isFunctionExpression(p) || ts.isClassExpression(p)) && p.name === node);
      if (isDecl) declared = true;
      else if (!isProp) out.push(node);
    }
    ts.forEachChild(node, visit);
  })(sf);
  return { refs: out, declared };
}
function wordUsed(text, word) { return new RegExp(`(?<![\\w$])${word.replace(/\$/g, "\\$")}(?![\\w$])`).test(text); }

/** Adds `imports` ([{spec, exportName|null(namespace)|"default", local}]) to a file, renaming refs where safe. */
function addImports(file, text, imports) {
  let sf = parse(file, text);
  const edits = [];
  const byspec = new Map();
  for (const imp of imports) {
    let local = imp.local;
    if (imp.kind === "named" && imp.exportName !== imp.local && !wordUsed(text, imp.exportName)) {
      const { refs, declared } = identifierRefs(sf, imp.local);
      if (!declared) {
        for (const r of refs) {
          if (ts.isShorthandPropertyAssignment(r.parent)) edits.push({ start: r.getStart(sf), end: r.end, text: `${imp.local}: ${imp.exportName}` });
          else edits.push({ start: r.getStart(sf), end: r.end, text: imp.exportName });
        }
        local = imp.exportName;
      }
    }
    if (!byspec.has(imp.spec)) byspec.set(imp.spec, []);
    byspec.get(imp.spec).push({ ...imp, local });
  }
  text = applyEdits(text, edits);
  sf = parse(file, text);
  // Merge with existing named imports from the same specifier where possible.
  const importDecls = sf.statements.filter(ts.isImportDeclaration);
  const merges = [];
  const lines = [];
  for (const [spec, list] of byspec) {
    const named = list.filter((i) => i.kind === "named");
    const others = list.filter((i) => i.kind !== "named");
    const existing = importDecls.find((d) => d.moduleSpecifier.text === spec && d.importClause && !d.importClause.isTypeOnly &&
      d.importClause.namedBindings && ts.isNamedImports(d.importClause.namedBindings));
    const fmt = (i) => (i.exportName === i.local ? i.local : `${i.exportName} as ${i.local}`);
    if (named.length && existing) {
      const nb = existing.importClause.namedBindings;
      const have = nb.elements.map((e) => e.getText(sf));
      const all = [...new Set([...have, ...named.map(fmt)])].sort((a, b) => a.localeCompare(b));
      merges.push({ start: nb.getStart(sf), end: nb.end, text: `{ ${all.join(", ")} }` });
    } else if (named.length) {
      lines.push(`import { ${named.map(fmt).sort((a, b) => a.localeCompare(b)).join(", ")} } from ${JSON.stringify(spec)};`);
    }
    for (const o of others) {
      if (o.kind === "namespace") lines.push(`import * as ${o.local} from ${JSON.stringify(spec)};`);
      else if (o.kind === "default") lines.push(`import ${o.local} from ${JSON.stringify(spec)};`);
    }
  }
  text = applyEdits(text, merges);
  if (lines.length) {
    sf = parse(file, text);
    const decls = sf.statements.filter(ts.isImportDeclaration);
    let at;
    if (decls.length) at = decls[decls.length - 1].end;
    else {
      // After the leading header comment block.
      const m = /^(?:\s*\/\/[^\n]*\n)*/.exec(text);
      at = m ? m[0].length : 0;
    }
    const insert = (decls.length ? "\n" : "") + lines.join("\n") + (decls.length ? "" : "\n");
    text = text.slice(0, at) + insert + text.slice(at);
  }
  return text;
}
function ensureExported(file, text, name) {
  const sf = parse(file, text);
  for (const st of sf.statements) {
    if (ts.isExportDeclaration(st) && st.exportClause && ts.isNamedExports(st.exportClause) && !st.moduleSpecifier) {
      if (st.exportClause.elements.some((e) => (e.propertyName || e.name).text === name)) return text;
    }
    const mods = ts.canHaveModifiers(st) ? ts.getModifiers(st) : undefined;
    if (mods?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if ((ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) && st.name?.text === name) return text;
      if (ts.isVariableStatement(st) && st.declarationList.declarations.some((d) => ts.isIdentifier(d.name) && d.name.text === name)) return text;
    }
  }
  const last = [...sf.statements].reverse().find((st) => ts.isExportDeclaration(st) && st.exportClause && ts.isNamedExports(st.exportClause) && !st.moduleSpecifier);
  if (last) {
    const names = [...last.exportClause.elements.map((e) => e.getText(sf)), name].sort((a, b) => a.localeCompare(b));
    return text.slice(0, last.getStart(sf)) + `export { ${names.join(", ")} };` + text.slice(last.end);
  }
  return text.replace(/\s*$/, `\n\nexport { ${name} };\n`);
}

// ---------------------------------------------------------- pattern rewrites
const LAZY_RE = /Promise\.resolve\(\)\.then\(\(\) => \((init_[\w$]+)\(\), ([\w$]+_exports)\)\)/g;
const TOESM_RE = /__toESM\((require_[\w$]+)\(\)(?:, 1)?\)/g;

async function rewritePatterns(target, file, text, log) {
  const imports = [];
  // Lazy esbuild imports -> dynamic import()
  const lazy = [...text.matchAll(LAZY_RE)];
  for (const m of lazy) {
    const section = defineSection(target, m[1]);
    if (section === undefined) throw new Error(`${m[1]} not found in bundle`);
    const appFile = appFileForSection(target, section);
    const spec = appFile ? relSpec(file, appFile) : await specForPackageFile(target, section);
    text = text.split(m[0]).join(`import(${JSON.stringify(spec)})`);
    log.push(`lazy ${m[1]} -> import(${spec})`);
  }
  // CJS interop: __toESM(require_x(), 1) -> namespace import
  for (const m of [...text.matchAll(TOESM_RE)]) {
    const section = defineSection(target, m[1]);
    const info = packageOfSection(section);
    if (!info) throw new Error(`${m[1]}: not a package section (${section})`);
    const spec = await specForPackageFile(target, section);
    const local = `${info.pkg.replace(/^@/, "").replace(/[^\w]+/g, "_")}_module`;
    text = text.split(m[0]).join(local);
    imports.push({ kind: "namespace", spec, local });
    log.push(`cjs ${m[1]} -> import * as ${local} from ${spec}`);
  }
  if (imports.length) text = addImports(file, text, imports);
  return text;
}

/** Removes `var x_exports = {}; __export(x_exports, {...});` blocks nobody references any more. */
function pruneNamespaces(files, contents, log) {
  const NS_RE = /(?:^|\n)var ([\w$]+_exports) = \{\};\n__export\(\1, \{[\s\S]*?\n\}\);/g;
  for (const file of files) {
    let text = contents.get(file);
    for (const m of [...text.matchAll(NS_RE)]) {
      const name = m[1];
      const others = [...contents].some(([f, t]) => f !== file && wordUsed(t, name));
      const rest = text.replace(m[0], "");
      const usedHere = new RegExp(`(?<![\\w$])${name}(?![\\w$])`).test(rest.replace(new RegExp(`export \\{[^}]*\\}`, "g"), ""));
      if (others || usedHere) continue;
      text = rest;
      text = text.replace(/export \{([^}]*)\};/g, (all, inner) => {
        const keep = inner.split(",").map((s) => s.trim()).filter((s) => s && s !== name);
        return keep.length ? `export { ${keep.join(", ")} };` : "";
      });
      log.push(`${path.relative(repo, file)}: removed unused namespace ${name}`);
    }
    // Local helper no longer needed?
    if (!/__export\(/.test(text.replace(/function __export\([^)]*\)\s*\{[\s\S]*?\n\}\n?/, ""))) {
      text = text.replace(/function __export\(target, all\) \{\n[^\n]*\n\}\n?/, "");
    } else if (!/function __export\(/.test(text)) {
      // Namespace still used: keep it self-contained (same helper as db/schema.ts).
      const helper = "function __export(target, all) {\n  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });\n}\n";
      text = text.replace(/\nvar ([\w$]+_exports) = \{\};/, (all) => `\n${helper}${all.slice(1)}`.replace(/^/, "\n"));
    }
    contents.set(file, text);
  }
}

/** After lazy-import rewriting, drop now-unused imports of esbuild namespace objects / initializers. */
function pruneDeadRuntimeImports(files, contents, log) {
  for (const file of files) {
    let text = contents.get(file);
    const sf = parse(file, text);
    const edits = [];
    for (const d of sf.statements.filter(ts.isImportDeclaration)) {
      const nb = d.importClause?.namedBindings;
      if (!nb || !ts.isNamedImports(nb)) continue;
      const dead = nb.elements.filter((e) => /^(init_[\w$]+|[\w$]+_exports)$/.test(e.name.text) &&
        identifierRefs(sf, e.name.text).refs.length === 0);
      if (!dead.length) continue;
      const keep = nb.elements.filter((e) => !dead.includes(e)).map((e) => e.getText(sf));
      edits.push(keep.length ? { start: nb.getStart(sf), end: nb.end, text: `{ ${keep.join(", ")} }` }
        : { start: d.getStart(sf), end: d.end, text: `import ${d.moduleSpecifier.getText(sf)};` });
      log.push(`${path.relative(repo, file)}: dropped dead import ${dead.map((e) => e.name.text).join(", ")}`);
    }
    if (edits.length) contents.set(file, applyEdits(text, edits));
  }
}

/** A declaration that only survived in another bundle (e.g. backend code inlined into Electron main). */
function declarationFromSplit(section, name) {
  const roots = ["main", "preload", "backend"].map((b) => path.join(extract, "..", "split", b));
  for (const root of roots) {
    const rel = section.replace(/^(\.\.\/)+/, "") + ".bundled.txt";
    const f = path.join(root, rel);
    if (!fs.existsSync(f)) continue;
    const sf = parse(f, fs.readFileSync(f, "utf8"));
    for (const st of sf.statements) {
      const names = ts.isVariableStatement(st) ? st.declarationList.declarations.map((d) => d.name.getText(sf)) :
        (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) && st.name ? [st.name.text] : [];
      if (names.includes(name)) return st.getText(sf);
    }
  }
  return null;
}
function declares(file, text, name) {
  const sf = parse(file, text);
  return sf.statements.some((st) => ts.isVariableStatement(st) ? st.declarationList.declarations.some((d) => d.name.getText(sf) === name) :
    (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) && st.name?.text === name);
}

// --------------------------------------------------------------------- main
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.resolve(dir, e.name)]);
}

const contents = new Map();
const allFiles = TARGETS.flatMap((t) => walk(t.src).filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts")));
for (const f of allFiles) contents.set(f, fs.readFileSync(f, "utf8"));
const targetOf = (file) => TARGETS.find((t) => file.startsWith(t.src + path.sep));
const log = [];

// 1. esbuild runtime patterns
for (const file of allFiles) {
  const t = targetOf(file);
  const before = contents.get(file);
  const after = await rewritePatterns(t, file, before, log);
  if (after !== before) contents.set(file, after);
}
pruneDeadRuntimeImports(allFiles, contents, log);
pruneNamespaces(allFiles, contents, log);
flush();

// 2. free identifiers, iterate to a fixed point
const unresolved = new Map();
for (let pass = 1; pass <= 5; pass++) {
  const free = new Map();
  for (const t of TARGETS) for (const [f, s] of freeIdentifiers([t.src], { lib: ["lib.es2023.d.ts"] })) if (s.size) free.set(f, s);
  let changed = 0;
  unresolved.clear();
  for (const [file, names] of free) {
    const t = targetOf(file);
    if (!t) continue;
    const imports = [];
    for (const name of names) {
      if (IGNORE.test(name)) continue;
      const section = defineSection(t, name);
      try {
        if (section === undefined) throw new Error("not a top-level binding of the original bundle");
        if (section === null) throw new Error("esbuild runtime helper");
        const appFile = appFileForSection(t, section);
        if (appFile) {
          if (appFile === file) throw new Error("declared in the same section (reconstruction dropped its declaration)");
          imports.push({ kind: "named", spec: relSpec(file, appFile), exportName: name, local: name });
          if (!declares(appFile, contents.get(appFile), name)) {
            const decl = declarationFromSplit(section, name);
            if (!decl) throw new Error(`${path.relative(repo, appFile)} lacks ${name}`);
            contents.set(appFile, contents.get(appFile).replace(/\n(export \{[^}]*\};\s*)$/, (_m, exp) => `\n${decl}\n\n${exp}`));
            log.push(`${path.relative(repo, appFile)}: restored declaration of ${name} from the split bundle`);
          }
          contents.set(appFile, ensureExported(appFile, contents.get(appFile), name));
          log.push(`${path.relative(repo, file)}: ${name} <- ${path.relative(repo, appFile)}`);
        } else {
          const b = await resolvePackageBinding(t, name, section);
          imports.push({ kind: b.exportName === "*" ? "namespace" : "named", spec: b.spec, exportName: b.exportName, local: name });
          log.push(`${path.relative(repo, file)}: ${name} <- ${b.spec}#${b.exportName}`);
        }
      } catch (e) {
        if (!unresolved.has(file)) unresolved.set(file, []);
        unresolved.get(file).push(`${name} (${e.message})`);
      }
    }
    if (imports.length) { contents.set(file, addImports(file, contents.get(file), imports)); changed++; }
  }
  flush();
  console.log(`pass ${pass}: updated ${changed} files`);
  if (!changed) break;
}

function flush() {
  if (DRY) return;
  for (const [f, t] of contents) if (fs.readFileSync(f, "utf8") !== t) fs.writeFileSync(f, t);
}
console.log(log.join("\n"));
if (unresolved.size) {
  console.log("\nUnresolved:");
  for (const [f, list] of unresolved) console.log(`  ${path.relative(repo, f)}: ${list.join(", ")}`);
  process.exitCode = 1;
} else console.log("\nNo unresolved free identifiers.");
