// Writes the installer script of a finished macOS build: tools/package-mac/install.sh with the version and the
// SHA-256 of both zips. Publish it together with exactly these zips.
//   node tools/package-mac/installer.mjs --dir release/mac/release [--out <file, default <dir>/install-mac.sh>]
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/** The oldest macOS of the app, also LSMinimumSystemVersion (build.mjs). */
export const MINIMUM_MACOS = "13";

export function installerScript(template, { version, arm64, x64, minimum = MINIMUM_MACOS }) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`not a version: ${version}`);
  for (const sha of [arm64, x64]) if (!/^[0-9a-f]{64}$/.test(sha)) throw new Error(`not a SHA-256: ${sha}`);
  const values = { VERSION: version, SHA256_ARM64: arm64, SHA256_X64: x64, MINIMUM_MACOS: minimum };
  const text = template.replaceAll("\r\n", "\n").replace(/='@([A-Z0-9_]+)@'/g, (_, name) => {
    if (!values[name]) throw new Error(`install.sh: unknown value ${name}`);
    return `='${values[name]}'`;
  });
  for (const value of Object.values(values)) if (!text.includes(`='${value}'`)) throw new Error("install.sh does not take every value");
  return text;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const opt = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
  const dir = path.resolve(opt("--dir") ?? "");
  const names = fs.readdirSync(dir).map((f) => /^Fluxgate-(\d+\.\d+\.\d+)-mac-(arm64|x64)\.zip$/.exec(f)).filter(Boolean);
  const sha = (arch) => {
    const found = names.filter((m) => m[2] === arch);
    if (found.length !== 1) throw new Error(`${dir}: ${found.length} release zips for ${arch}, expected one`);
    return crypto.createHash("sha256").update(fs.readFileSync(path.join(dir, found[0][0]))).digest("hex");
  };
  const versions = new Set(names.map((m) => m[1]));
  if (versions.size !== 1) throw new Error(`${dir}: packages of ${versions.size} versions`);
  const out = path.resolve(opt("--out") ?? path.join(dir, "install-mac.sh"));
  fs.writeFileSync(out, installerScript(fs.readFileSync(path.join(import.meta.dirname, "install.sh"), "utf8"), { version: [...versions][0], arm64: sha("arm64"), x64: sha("x64") }));
  console.log(out);
}
