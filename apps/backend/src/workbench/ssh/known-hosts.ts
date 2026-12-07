// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash16, createHmac as createHmac2 } from "node:crypto";
import fs34 from "node:fs";
import path40 from "node:path";
function knownHostsName(host, port3) {
  let bare = host.replace(/^\[(.*)\]$/, "$1");
  return !port3 || port3 === 22 ? bare : `[${bare}]:${port3}`;
}
function fingerprintOf(keyBase64) {
  return `SHA256:${createHash16("sha256").update(Buffer.from(keyBase64, "base64")).digest("base64").replace(/=+$/, "")}`;
}
function parseKnownHosts(text9) {
  let out2 = [];
  return text9.split(/\r?\n/).forEach((raw2, i) => {
    let line = raw2.trim();
    if (!line || line.startsWith("#")) return;
    let parts = line.split(/\s+/), marker40 = null;
    if ((parts[0] === "@cert-authority" || parts[0] === "@revoked") && (marker40 = parts.shift()), parts.length < 3) return;
    let [hostPatterns, keyType, keyBase64] = parts;
    /^[A-Za-z0-9+/]+=*$/.test(keyBase64) && out2.push({ line: i + 1, marker: marker40, hostPatterns, keyType, keyBase64, fingerprint: fingerprintOf(keyBase64), hashed: hostPatterns.startsWith("|1|") });
  }), out2;
}
function globToRegExp(pattern2) {
  let esc2 = pattern2.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".");
  return new RegExp(`^${esc2}$`, "i");
}
function hashedMatches(entry2, name40) {
  let m = /^\|1\|([^|]+)\|([^|]+)$/.exec(entry2);
  return m ? createHmac2("sha1", Buffer.from(m[1], "base64")).update(name40).digest("base64") === m[2] : !1;
}
function hostFieldMatches(field, name40) {
  if (field.startsWith("|1|")) return hashedMatches(field, name40);
  let matched = !1;
  for (let pattern2 of field.split(","))
    if (pattern2.startsWith("!")) {
      if (globToRegExp(pattern2.slice(1)).test(name40)) return !1;
    } else globToRegExp(pattern2).test(name40) && (matched = !0);
  return matched;
}
function keyTypeMatches(display, keyType) {
  let d = display.toUpperCase(), k2 = keyType.toLowerCase();
  return d === "ED25519" ? k2 === "ssh-ed25519" || k2.startsWith("ssh-ed25519-cert") : d === "ECDSA" ? k2.startsWith("ecdsa-sha2-") : d === "RSA" ? k2 === "ssh-rsa" || k2.startsWith("rsa-sha2") || k2.startsWith("ssh-rsa-cert") : d === "ED448" ? k2 === "ssh-ed448" : k2 === display.toLowerCase();
}
function removeKnownHostLine(req2) {
  if (!req2.confirmedIndependentCheck) return { ok: !1, reason: "not_confirmed" };
  let text9;
  try {
    text9 = fs34.readFileSync(req2.file, "utf8");
  } catch {
    return { ok: !1, reason: "file_missing" };
  }
  let entry2 = parseKnownHosts(text9).find((e10) => e10.line === req2.line);
  if (!entry2 || !hostFieldMatches(entry2.hostPatterns, knownHostsName(req2.host, req2.port)) || !keyTypeMatches(req2.keyType, entry2.keyType))
    return { ok: !1, reason: "line_mismatch" };
  let eol = text9.includes(`\r
`) ? `\r
` : `
`, lines = text9.split(/\r?\n/), removed = lines.splice(req2.line - 1, 1)[0] ?? "", backup = `${req2.file}.old`;
  fs34.copyFileSync(req2.file, backup);
  let tmp = path40.join(path40.dirname(req2.file), `.${path40.basename(req2.file)}.${process.pid}.tmp`);
  return fs34.writeFileSync(tmp, lines.join(eol), { mode: 384 }), fs34.renameSync(tmp, req2.file), { ok: !0, removed, backup };
}
function knownHostsDisabled(userKnownHostsFiles) {
  return userKnownHostsFiles.length ? userKnownHostsFiles.every((f) => /^(?:\/dev\/null|none|nul)$/i.test(f.trim())) : !1;
}

export { fingerprintOf, globToRegExp, hashedMatches, hostFieldMatches, keyTypeMatches, knownHostsDisabled, knownHostsName, parseKnownHosts, removeKnownHostLine };
