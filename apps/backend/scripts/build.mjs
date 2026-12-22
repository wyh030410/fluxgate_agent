// Builds build/backend.mjs the way the original was shipped: one ESM bundle with all
// pure-JS dependencies inlined; only native modules stay external (they ship in
// app.asar.unpacked/node_modules next to the bundle).
import { build } from "esbuild";
import path from "node:path";
import { buildKind, buildKindDefine } from "../../../tools/build-kind.mjs";

const root = path.resolve(import.meta.dirname, "..");
await build({
  absWorkingDir: root,
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  outfile: "build/backend.mjs",
  define: buildKindDefine(buildKind()),
  external: ["better-sqlite3", "sharp", "@img/*", "electron"],
  // Same shim the original bundle starts with: CJS dependencies inside an ESM bundle
  // need require/__filename/__dirname.
  banner: {
    js: [
      "import { createRequire as __hbCreateRequire } from 'module'",
      "import __hbPath from 'path'",
      "import { fileURLToPath as __hbFileURLToPath } from 'url'",
      "const require = __hbCreateRequire(import.meta.url)",
      "var __filename = __hbFileURLToPath(import.meta.url)",
      "var __dirname = __hbPath.dirname(__filename)"
    ].join("\n")
  },
  logLevel: "warning",
  legalComments: "none"
});
