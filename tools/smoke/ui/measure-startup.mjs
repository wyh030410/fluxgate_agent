#!/usr/bin/env node
// Start-up time of the built app in the hidden harness: N launches on one profile, the medians between the lines of
// its startup.log. The first launch (new database) is shown but not counted.
// Usage: node tools/smoke/ui/measure-startup.mjs --work <scratch dir> --electron-sqlite <file> [--launches 10]
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { assertScratchPath } from "./paths.mjs";

const repo = path.resolve(import.meta.dirname, "../../..");
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const work = assertScratchPath(opt("--work"), "--work"), sqlite = opt("--electron-sqlite"), launches = Number(opt("--launches", "10"));
const userData = path.join(work, "startup-profile");
fs.rmSync(userData, { recursive: true, force: true });

const at = (lines, text) => { const l = lines.find((x) => x.includes(text)); return l ? Date.parse(l.match(/\d{4}-\d\d-\d\dT[\d:.]+Z/)?.[0]) : NaN; };
const rows = [];
for (let i = 0; i <= launches; i++) {
  const r = spawnSync(process.execPath, [path.join(repo, "tools/smoke/ui/run.mjs"), "--gateway", "--user-data", userData, "--electron-sqlite", sqlite, "--timeout", "90", ...(i ? ["--reuse-profile"] : []), "--scenario", path.join(repo, "tools/smoke/ui/scenarios/su-startup.cjs")], { cwd: repo, encoding: "utf8" });
  if (r.status !== 0) { console.log(`launch ${i} failed\n${r.stdout}${r.stderr}`); continue; }
  const all = fs.readFileSync(path.join(userData, "logs/startup.log"), "utf8").split("\n");
  const lines = all.slice(all.findLastIndex((l) => l.includes("launch version=")));
  const t0 = at(lines, "launch version="), row = {
    fork: at(lines, "backend forked") - t0,
    healthy: at(lines, "backend healthy, loading") - t0,
    loaded: at(lines, "application loaded") - t0,
    backend: Number(lines.join("\n").match(/listening after (\d+) ms/)?.[1] ?? NaN),
    imports: Number(lines.join("\n").match(/imports=(\d+)/)?.[1] ?? NaN),
    steps: lines.join("\n").match(/imports=\d+ (.*)/)?.[1] ?? ""
  };
  console.log(`${i ? `launch ${i}` : "first launch"}: ${JSON.stringify(row)}`);
  if (i) rows.push(row);
}
const median = (k) => { const v = rows.map((r) => r[k]).filter(Number.isFinite).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
console.log(`median of ${rows.length}: ${JSON.stringify(Object.fromEntries(["fork", "healthy", "loaded", "backend", "imports"].map((k) => [k, median(k)])))} (ms after the main process began; backend and imports: after its own start)`);
