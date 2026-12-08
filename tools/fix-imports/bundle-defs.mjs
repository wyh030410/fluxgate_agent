import fs from "node:fs";
import * as acorn from "acorn";
const src = fs.readFileSync(process.argv[2], "utf8");
const names = process.argv.slice(3);
// section markers
const markers = []; const re = /^\/\/ (\S.*)$/gm; let m;
while ((m = re.exec(src))) markers.push([m.index, m[1]]);
const ast = acorn.parse(src, { ecmaVersion: "latest", sourceType: "module", allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true });
const sec = (pos) => { let lo = 0, hi = markers.length - 1, r = null; while (lo <= hi) { const mid = (lo + hi) >> 1; if (markers[mid][0] <= pos) { r = markers[mid][1]; lo = mid + 1; } else hi = mid - 1; } return r; };
const defs = new Map();
const add = (n, pos, kind) => { if (!defs.has(n)) defs.set(n, []); defs.get(n).push({ section: sec(pos), kind, pos }); };
const pat = (p, pos, kind) => { if (!p) return; if (p.type === "Identifier") add(p.name, pos, kind); else if (p.type === "ObjectPattern") p.properties.forEach((q) => pat(q.value || q.argument, pos, kind)); else if (p.type === "ArrayPattern") p.elements.forEach((q) => pat(q, pos, kind)); else if (p.type === "RestElement") pat(p.argument, pos, kind); else if (p.type === "AssignmentPattern") pat(p.left, pos, kind); };
for (const s of ast.body) {
  if (s.type === "VariableDeclaration") s.declarations.forEach((d) => pat(d.id, d.start, s.kind));
  else if ((s.type === "FunctionDeclaration" || s.type === "ClassDeclaration") && s.id) add(s.id.name, s.start, s.type);
  else if (s.type === "ImportDeclaration") s.specifiers.forEach((sp) => add(sp.local.name, s.start, "import:" + s.source.value + ":" + (sp.imported?.name ?? sp.type)));
}
for (const n of names) console.log(n, JSON.stringify((defs.get(n) || []).map((d) => [d.section, d.kind, src.slice(d.pos, d.pos + 120).replace(/\n/g, " ")])));
