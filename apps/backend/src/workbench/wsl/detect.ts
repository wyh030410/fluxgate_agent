// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { childProcessEnv } from "../env";

import { execFile as nodeExecFile } from "node:child_process";
import { promisify } from "node:util";
async function detectWslDistros(execFileFn) {
  if (process.platform !== "win32") return [];
  let exec = execFileFn ?? (async (file4, args, opts) => await execFileAsync(file4, args, { encoding: "buffer", timeout: opts.timeout, env: opts.env ?? childProcessEnv() })), stdout;
  try {
    let result2 = await exec("wsl.exe", ["--list", "--verbose"], { encoding: "buffer", timeout: 1e4, env: childProcessEnv() }), raw2 = Buffer.isBuffer(result2.stdout) ? result2.stdout : Buffer.from(result2.stdout, "binary");
    stdout = decodeWslOutput(raw2);
  } catch {
    return [];
  }
  return parseWslList(stdout);
}
function decodeWslOutput(buf) {
  if (buf.length >= 2 && buf[0] === 255 && buf[1] === 254)
    return buf.slice(2).toString("utf16le");
  let zeroCount = 0;
  for (let i = 1; i < Math.min(buf.length, 40); i += 2)
    buf[i] === 0 && zeroCount++;
  return zeroCount > 4 ? buf.toString("utf16le") : buf.toString("utf8");
}
function parseWslList(text9) {
  let lines = text9.split(/\r?\n/).map((l2) => l2.trim()).filter(Boolean), distros = [];
  for (let line of lines) {
    if (/^NAME\s/i.test(line)) continue;
    let isDefault2 = line.startsWith("*"), parts = line.replace(/^\*\s*/, "").split(/\s+/);
    if (parts.length < 3) continue;
    let [name40, state2, versionStr] = parts, version4 = parseInt(versionStr ?? "0", 10);
    !name40 || isNaN(version4) || distros.push({ name: name40, isDefault: isDefault2, version: version4, state: state2 ?? "" });
  }
  return distros;
}
function getWsl2Distros(distros) {
  let wsl2 = distros.filter((d) => d.version === 2);
  return [...wsl2.filter((d) => d.isDefault), ...wsl2.filter((d) => !d.isDefault)];
}
let execFileAsync;

    execFileAsync = promisify(nodeExecFile);

export { decodeWslOutput, detectWslDistros, execFileAsync, getWsl2Distros, parseWslList };
