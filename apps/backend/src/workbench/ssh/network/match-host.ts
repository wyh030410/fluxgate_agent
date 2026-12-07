// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";
import { validateSshHost } from "../connection-form";

function invalid5(field) {
  throw new WorkbenchError("INVALID_COMMAND", `invalid ${field} for ssh -G`, { hint: "ssh_match_host_invalid", detail: field });
}
function shown(args) {
  return ["ssh", ...args].map((w) => /^[A-Za-z0-9_@%+=:,./-]+$/.test(w) ? w : `'${w.replace(/'/g, "'\\''")}'`).join(" ");
}
function parseSshGOutput(stdout) {
  let out2 = {};
  for (let line of stdout.split(/\r?\n/)) {
    let sp2 = line.indexOf(" ");
    if (sp2 === -1) continue;
    let key = line.slice(0, sp2).toLowerCase(), val = line.slice(sp2 + 1).trim();
    key in out2 || (out2[key] = val);
  }
  return out2;
}
async function runMatchHostComparison(runSshG, host, opts = {}) {
  let resolvedHost = opts.resolvedHost ?? null, user = opts.user ?? null;
  validateSshHost(host) !== null && invalid5("host"), user !== null && !USER_RE2.test(user) && invalid5("user"), resolvedHost !== null && !HOSTNAME_RE.test(resolvedHost) && invalid5("resolvedHost");
  let args1 = ["-G", "--", host], cmd1 = shown(args1), r12 = await runSshG(args1).catch((e10) => ({ stdout: "", stderr: String(e10) })), map1 = parseSshGOutput(r12.stdout), configured = map1.hostname && HOSTNAME_RE.test(map1.hostname) ? map1.hostname : host, target = resolvedHost ?? configured, args2 = user ? ["-G", "-l", user, "--", target] : ["-G", "--", target], cmd2 = shown(args2), r2 = await runSshG(args2).catch((e10) => ({ stdout: "", stderr: String(e10) })), map22 = parseSshGOutput(r2.stdout), allKeys2 = new Set([...Object.keys(map1), ...Object.keys(map22)].filter((k2) => MATCH_INTERESTING_KEYS.has(k2))), diffs = [];
  for (let key of allKeys2) {
    let v1 = map1[key] ?? null, v22 = map22[key] ?? null;
    v1 !== v22 && diffs.push({ key, plainValue: v1, contextValue: v22 });
  }
  let hasDiff = diffs.length > 0, explanation = buildExplanation(host, target, user, diffs);
  return {
    host,
    resolvedHost: target !== host ? target : null,
    user,
    diffs,
    hasDiff,
    explanation,
    commands: [cmd1, cmd2]
  };
}
function buildExplanation(host, target, user, diffs) {
  if (diffs.length === 0)
    return [
      `No difference found between \`ssh -G ${host}\` and the context-aware invocation.`,
      "If your Match block is still not firing, check that the Match criteria match the final resolved hostname and username that Desktop uses, not the original alias."
    ];
  let lines = [
    `Found ${diffs.length} difference${diffs.length === 1 ? "" : "s"} between the two ssh -G invocations:`
  ];
  for (let d of diffs) {
    let p = d.plainValue ?? "(not set)", c10 = d.contextValue ?? "(not set)";
    lines.push(`  ${d.key}: plain="${p}" vs context="${c10}"`);
  }
  return lines.push(
    "",
    `This means your ssh_config has a Match block that only applies when OpenSSH knows the final resolved hostname (${target})` + (user ? ` and username (${user})` : "") + ".",
    "Desktop resolves the hostname and username before connecting, so it triggers the Match block.",
    "A plain `ssh` invocation with the alias does not trigger it.",
    "You can reproduce the Desktop behavior with the second command above.",
    "",
    "To fix: convert the Match block to a plain Host block, or ensure the alias also matches the Match criteria in your ssh_config. Do not change the config on Desktop's behalf."
  ), lines;
}
let USER_RE2, HOSTNAME_RE, MATCH_INTERESTING_KEYS;


    USER_RE2 = /^[A-Za-z0-9._][A-Za-z0-9._-]{0,63}$/, HOSTNAME_RE = /^(?:[A-Za-z0-9_][A-Za-z0-9._-]{0,252}|\[[0-9A-Fa-f:.]+\]|[0-9A-Fa-f:.]+)$/;
    MATCH_INTERESTING_KEYS = /* @__PURE__ */ new Set([
      "hostname",
      "user",
      "port",
      "identityfile",
      "certificatefile",
      "proxyjump",
      "proxycommand",
      "stricthostkeychecking",
      "userknownhostsfile",
      "forwardagent",
      "connecttimeout",
      "localforward",
      "remoteforward"
    ]);

export { HOSTNAME_RE, MATCH_INTERESTING_KEYS, USER_RE2, buildExplanation, invalid5, parseSshGOutput, runMatchHostComparison, shown };
