#!/usr/bin/env node
// Makes a copy of a packaged app startable only through the hidden entry of this harness, and checks that right
// before a start (run.mjs --packaged). Nothing here starts the app.
//
//   node tools/smoke/ui/packaged/prepare.mjs <dir>           prepare a scratch copy of win-unpacked
//   node tools/smoke/ui/packaged/prepare.mjs --check <dir>   print the evidence; exit 1 when it must not be started
//
// Electron looks for its app in resources/ only, as app.asar, app, default_app.asar, in this order (read from the
// exe by searchOrder). So the whole resources directory is moved to payload/, and the new resources/ holds nothing
// but the hidden entry: without that entry there is no app to start, and no way for the real one to be found first.
// (2026-12-22: the entry was added beside app.asar, which won; the app ran visibly.)
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { kindOfPackage } from "../../../build-kind.mjs";
import { readAsarFile } from "../../../package-win/engine.mjs";
import { assertScratchPath } from "../paths.mjs";

const HIDDEN_MAIN = path.resolve(import.meta.dirname, "../hidden-main.cjs");
const ORDER = ["app.asar", "app", "default_app.asar"];
export const EXE = "Fluxgate.exe";
export const payloadOf = (dir) => path.join(dir, "payload");

/** The two files of the entry. Any error before the app is loaded ends the process: Electron would show it in a box. */
export const entryFiles = ({ name, productName, version }) => ({
  "package.json": JSON.stringify({ name, productName, version, main: "index.cjs" }, null, 1),
  "index.cjs": `const fail = (err) => { try { process.stderr.write("ui harness: " + (err && err.stack || err) + "\\n"); } finally { process.exit(3); } };
// Electron has a listener of its own, which shows the error in a box when it is the only one: without it, ours is the
// only one until the app adds its own. From then on the app's count.
process.removeAllListeners("uncaughtException");
process.on("uncaughtException", (err) => { if (process.listenerCount("uncaughtException") === 1) fail(err); });
process.on("unhandledRejection", (err) => { if (process.listenerCount("unhandledRejection") === 1) fail(err); });
try { require(${JSON.stringify(HIDDEN_MAIN)}); } catch (err) { fail(err); }
`
});
const writeEntry = (dir, pkg) => {
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, text] of Object.entries(entryFiles(pkg))) fs.writeFileSync(path.join(dir, name), text);
};
export { writeEntry };

export function prepare(dir) {
  const resources = path.join(dir, "resources"), payload = payloadOf(dir);
  if (fs.existsSync(payload)) throw new Error(`${dir} is prepared already; use a new copy`);
  const pkg = JSON.parse(readAsarFile(path.join(resources, "app.asar"), "package.json").toString("utf8"));
  fs.renameSync(resources, payload);
  writeEntry(path.join(resources, "app"), pkg);
}

/** The names Electron looks for in resources/, in its order, from the machine code of `exe` (x64). */
export function searchOrder(exe) {
  const b = fs.readFileSync(exe);
  if (b.readUInt16LE(0) !== 0x5a4d) return [];
  const pe = b.readUInt32LE(0x3c), first = pe + 24 + b.readUInt16LE(pe + 20);
  const sections = Array.from({ length: b.readUInt16LE(pe + 6) }, (_, i) => first + i * 40).map((o) => ({ va: b.readUInt32LE(o + 12), size: b.readUInt32LE(o + 16), at: b.readUInt32LE(o + 20) }));
  const text = (rva) => {
    const s = sections.find((x) => rva >= x.va && rva < x.va + x.size);
    if (!s) return "";
    const from = s.at + rva - s.va;
    return b.toString("latin1", from, Math.min(b.indexOf(0, from), from + 40));
  };
  // The code that builds the list has "app.asar" as an immediate operand (mov rbx, imm64) next to the other names.
  const mark = Buffer.concat([Buffer.from([0x48, 0xbb]), Buffer.from("app.asar")]);
  for (let at = b.indexOf(mark); at >= 0; at = b.indexOf(mark, at + 1)) {
    const code = sections.find((x) => at >= x.at && at < x.at + x.size);
    if (!code) continue;
    const found = ["app.asar"];
    for (let k = at; k < at + 200; k++) {
      if ((b[k] !== 0x48 && b[k] !== 0x4c) || b[k + 1] !== 0x8d || (b[k + 2] & 0xc7) !== 0x05) continue; // lea r, [rip+x]
      const name = text(k + 7 + b.readInt32LE(k + 3) + code.va - code.at);
      if (ORDER.includes(name) && !found.includes(name)) found.push(name);
    }
    if (found.length === ORDER.length) return found;
  }
  return [];
}

/** Electron fuses of `exe`: "0" off, "1" on, by index (4: asar integrity check, 5: only load the app from app.asar). */
export function fuses(exe) {
  const b = fs.readFileSync(exe), mark = Buffer.from("dL7pKGdnNz796PbbjQWNKmHXBZaB9tsX"), at = b.indexOf(mark);
  return at < 0 ? "" : b.toString("latin1", at + mark.length + 2, at + mark.length + 2 + b[at + mark.length + 1]);
}

/** { problems, evidence }. Started only when problems is empty. */
export function inspect(dir) {
  const problems = [], evidence = {};
  const step = (what, fn) => { try { const problem = fn(); if (problem) problems.push(problem); } catch (err) { problems.push(`${what}: ${err.message}`); } };
  const resources = path.join(dir, "resources"), app = path.join(resources, "app"), exe = path.join(dir, EXE), asar = path.join(payloadOf(dir), "app.asar");
  step("resources", () => {
    evidence.resources = fs.readdirSync(resources, { withFileTypes: true }).map((e) => `${e.name}${e.isSymbolicLink() ? " (link)" : e.isDirectory() ? "/" : ""}`);
    if (evidence.resources.join() !== "app/") return `resources/ may only hold the hidden entry app/, found: ${evidence.resources.join(", ") || "nothing"}`;
  });
  step("entry", () => {
    evidence.main = JSON.parse(fs.readFileSync(path.join(app, "package.json"), "utf8")).main;
    const pkg = JSON.parse(readAsarFile(asar, "package.json").toString("utf8"));
    for (const [name, text] of Object.entries(entryFiles(pkg))) if (fs.readFileSync(path.join(app, name), "utf8") !== text) return `resources/app/${name} is not the hidden entry`;
    if (fs.readdirSync(app).length !== 2) return "resources/app/ holds other files";
  });
  step("exe", () => {
    evidence.searchOrder = searchOrder(exe);
    evidence.fuses = fuses(exe);
    if (evidence.searchOrder.join() !== ORDER.join()) return `${EXE}: the order in which it looks for its app could not be confirmed`;
    if (evidence.fuses[4] !== "0" || evidence.fuses[5] !== "0") return `${EXE}: unexpected fuses ${evidence.fuses}`;
  });
  step("build kind", () => {
    evidence.kind = kindOfPackage(asar);
    evidence.asarSha256 = crypto.createHash("sha256").update(fs.readFileSync(asar)).digest("hex");
    if (evidence.kind !== "qa") return `this is a ${evidence.kind} build; only a qa build is started here`;
  });
  return { problems, evidence };
}

// ---- the fluxgate:// links of this user -------------------------------------------------------------------------
const KEY = "HKCU\\Software\\Classes\\fluxgate";
const reg = (...args) => spawnSync("reg", args, { encoding: "utf8", windowsHide: true });

/**
 * Remember the links now, exported to `file`; the returned function puts them back if they changed and says
 * whether they had. Safe to call more than once.
 */
export function guardLinks(file, run = reg) {
  const read = (to) => {
    fs.rmSync(to, { force: true });
    if (run("export", KEY, to, "/y").status === 0) return fs.readFileSync(to);
    if (run("query", KEY).status === 0) throw new Error("refusing to start: the fluxgate:// links cannot be exported");
    return null; // not registered
  };
  const before = read(file);
  const same = (now) => (before && now ? before.equals(now) : before === now);
  return () => {
    if (same(read(`${file}.now`))) return false;
    // Kept to look at later. There is no such file when the links were deleted.
    if (fs.existsSync(`${file}.now`)) fs.copyFileSync(`${file}.now`, `${file}.changed`, fs.constants.COPYFILE_FICLONE);
    run("delete", KEY, "/f");
    if (before) run("import", file);
    if (!same(read(`${file}.now`))) throw new Error(`the fluxgate:// links changed and could not be restored; import ${file} by hand`);
    return true;
  };
}

/** Running copies of the app, from any directory; starting beside the owner's own one is refused. */
export function runningApps(list = () => spawnSync("tasklist", ["/fo", "csv", "/nh"], { encoding: "utf8", windowsHide: true })) {
  const r = list();
  if (r.status !== 0) throw new Error("refusing to start: the process list cannot be read");
  return { all: r.stdout, apps: r.stdout.split(/\r?\n/).filter((l) => l.toLowerCase().startsWith(`"${EXE.toLowerCase()}"`)) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const check = process.argv.includes("--check");
  try {
    const dir = assertScratchPath(process.argv.slice(2).find((a) => !a.startsWith("--")), "the package copy");
    if (!check) prepare(dir);
    const { problems, evidence } = inspect(dir);
    console.log(JSON.stringify(evidence, null, 1));
    console.log(problems.length ? `MUST NOT BE STARTED:\n  ${problems.join("\n  ")}` : "only the hidden entry can be started");
    process.exit(problems.length ? 1 : 0);
  } catch (err) { console.error(err.message); process.exit(2); }
}
