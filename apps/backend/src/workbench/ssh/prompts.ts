// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function clientPrefixesKiPrompts(version4) {
  if (!version4 || version4.length === 0) return !1;
  let [maj = 0, min3 = 0] = version4;
  return maj > KI_PREFIX_MIN_VERSION[0] || maj === KI_PREFIX_MIN_VERSION[0] && min3 >= KI_PREFIX_MIN_VERSION[1];
}
function classifyKi(t2, user, host, body6) {
  return /verification code|one[- ]time|\botp\b|passcode|two[- ]factor|token code|authenticator|\bpin\b/i.test(body6) ? { kind: "otp", text: t2, user, host, ki: !0 } : /password:\s*$/i.test(body6) ? { kind: "password", text: t2, user, host, ki: !0 } : /\(yes\/no[^)]*\)\??\s*$/i.test(body6) || /\?\s*$/.test(body6) ? { kind: "confirm", text: t2, user, host, ki: !0 } : { kind: "unknown", text: t2, user, host, ki: !0 };
}
function classifyPrompt(text9) {
  let t2 = text9.replace(/\r/g, ""), ki = KI_PREFIX.exec(t2);
  if (ki) return classifyKi(t2, ki[1], ki[2], ki[3].trim());
  let hk2 = /^The authenticity of host '([^'\n]+)' can't be established/.exec(t2);
  if (hk2) {
    let shown2 = hk2[1].replace(/\s*\(.*\)\s*$/, "").trim(), bracket = /^\[(.+)\]:(\d+)$/.exec(shown2), fp2 = /(\S+) key fingerprint is (SHA256:[A-Za-z0-9+/=]+|MD5:[0-9a-f:]+)/i.exec(t2);
    return {
      kind: "host_key_new",
      text: t2,
      host: bracket ? bracket[1] : shown2,
      port: bracket ? Number(bracket[2]) : 22,
      keyType: fp2?.[1]?.toUpperCase(),
      fingerprint: fp2?.[2]?.replace(/\.$/, "")
    };
  }
  let pass = /^Enter passphrase for (?:key )?['"]([^'"\n]+)['"]/i.exec(t2);
  if (pass) return { kind: "passphrase", text: t2, keyPath: pass[1] };
  let body6 = t2.trim();
  if (/verification code|one[- ]time|\botp\b|passcode|two[- ]factor|token code|authenticator|\bpin\b/i.test(body6))
    return { kind: "otp", text: t2 };
  let pw2 = /^([^@\s]+)@([^\s']+)'s password:\s*$/i.exec(body6);
  return pw2 ? { kind: "password", text: t2, user: pw2[1], host: pw2[2] } : /password:\s*$/i.test(body6) ? { kind: "password", text: t2 } : /\(yes\/no[^)]*\)\??\s*$/i.test(body6) || /\?\s*$/.test(body6) ? { kind: "confirm", text: t2 } : { kind: "unknown", text: t2 };
}
function hostKeyRole(prompt, target, jumps) {
  let name40 = (prompt.host ?? "").toLowerCase();
  return name40 ? jumps.some((j10) => j10.host.toLowerCase() === name40 || (j10.hostname ?? "").toLowerCase() === name40) ? "jump" : name40 === target.hostname.toLowerCase() || name40 === target.destination.toLowerCase() ? "target" : "other" : "other";
}
function hostKeyAnswer(trust) {
  return trust ? "yes" : "no";
}
let KI_PREFIX, KI_PREFIX_MIN_VERSION;

    KI_PREFIX = /^\(([^@()\s]+)@([^()\s]+)\)\s([\s\S]*)$/, KI_PREFIX_MIN_VERSION = [8, 7];

export { KI_PREFIX, KI_PREFIX_MIN_VERSION, classifyKi, classifyPrompt, clientPrefixesKiPrompts, hostKeyAnswer, hostKeyRole };
