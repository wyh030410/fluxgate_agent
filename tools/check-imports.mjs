#!/usr/bin/env node
// Fails when any reconstructed module still references an identifier that is neither
// declared nor imported (the class of bug tools/reconstruct introduced).  The TypeScript
// checker is used with @ts-nocheck disabled, so this also covers @ts-nocheck files.
import path from "node:path";
import { freeIdentifiers } from "./fix-imports/free-idents.mjs";

const repo = path.resolve(import.meta.dirname, "..");
let bad = 0;
for (const root of ["apps/backend/src", "apps/desktop/src"]) {
  for (const [file, names] of freeIdentifiers([path.join(repo, root)], { lib: ["lib.es2023.d.ts"] })) {
    if (!names.size) continue;
    bad += names.size;
    console.error(`${path.relative(repo, file)}: ${[...names].join(", ")}`);
  }
}
if (bad) { console.error(`check-imports: ${bad} unresolved identifier(s)`); process.exit(1); }
console.log("check-imports: no unresolved identifiers");
