// Run by build.mjs with the packaged Fluxgate.exe as Node (ELECTRON_RUN_AS_NODE): proves that the native
// modules inside the package load in this Electron and work, not only that the files are there.
"use strict";
const { createRequire } = require("node:module");
const path = require("node:path");
const asar = process.argv[2];
const load = createRequire(path.join(asar, "build", "backend.mjs"));

const loaded = [];
const dlopen = process.dlopen;
process.dlopen = function (mod, file, ...rest) { loaded.push(String(file)); return dlopen.call(this, mod, file, ...rest); };

(async () => {
  if (!process.versions.electron) throw new Error("not running in Electron");
  const Database = load("better-sqlite3");
  const db = new Database(":memory:");
  db.exec("CREATE TABLE t (v TEXT); INSERT INTO t VALUES ('ok')");
  if (db.prepare("SELECT v FROM t").get().v !== "ok") throw new Error("better-sqlite3: wrong answer");
  const sqlite = db.prepare("SELECT sqlite_version() AS v").get().v;
  db.close();
  const png = await load("sharp")({ create: { width: 2, height: 2, channels: 3, background: "red" } }).png().toBuffer();
  if (!png.length) throw new Error("sharp: empty image");
  const unpacked = `${asar}.unpacked${path.sep}`.toLowerCase();
  const outside = loaded.filter((f) => !path.resolve(f.replace(/^\\\\\?\\/, "")).toLowerCase().startsWith(unpacked) && !/app\.asar[\\/]/i.test(f));
  if (outside.length) throw new Error(`loaded from outside the package: ${outside.join(", ")}`);
  console.log(`packaged native modules: ok (electron ${process.versions.electron}, modules ABI ${process.versions.modules}, SQLite ${sqlite}; ${loaded.map((f) => path.basename(f)).join(", ")})`);
})().catch((err) => { console.error(`packaged native modules: ${err?.stack ?? err}`); process.exit(1); });
