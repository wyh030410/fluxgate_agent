// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { splitSshHost } from "./connection-form";
import { SshFailure } from "./errors";


function __export(target, all) {
  for (const name in all) Object.defineProperty(target, name, { enumerable: true, get: all[name] });
}
var ssh_config_exports = {};
__export(ssh_config_exports, {
  builtinEndpoint: () => builtinEndpoint,
  execSshG: () => execSshG,
  forwardingFindings: () => forwardingFindings,
  openSshEndpoint: () => openSshEndpoint,
  parseProxyJump: () => parseProxyJump,
  parseSshG: () => parseSshG,
  proxyCommandHops: () => proxyCommandHops,
  proxyCommandJump: () => proxyCommandJump,
  resolveSshConfig: () => resolveSshConfig,
  sshGArgs: () => sshGArgs
});
import { execFile as execFile10 } from "node:child_process";
import os10 from "node:os";
function parseSshG(text9) {
  let raw2 = {};
  for (let line of text9.split(/\r?\n/)) {
    let m = /^([a-z0-9]+)\s+(.*)$/.exec(line.trim());
    if (!m) continue;
    let key = m[1], values2 = MULTI_SPACE_KEYS.has(key) ? m[2].split(/\s+/).filter(Boolean) : [m[2].trim()];
    (raw2[key] ??= []).push(...values2);
  }
  let one2 = (k2) => {
    let v10 = raw2[k2]?.[0];
    return v10 === void 0 || v10 === "none" || v10 === "" ? null : v10;
  }, ct = one2("connecttimeout");
  return {
    hostname: one2("hostname") ?? "",
    user: one2("user"),
    port: Number(one2("port") ?? 22) || 22,
    identityFiles: raw2.identityfile ?? [],
    certificateFiles: (raw2.certificatefile ?? []).filter((v10) => v10 !== "none"),
    proxyJump: one2("proxyjump"),
    proxyCommand: one2("proxycommand"),
    connectTimeout: ct && /^\d+$/.test(ct) ? Number(ct) : null,
    forwardAgent: one2("forwardagent") ?? "no",
    forwardX11: (one2("forwardx11") ?? "no") === "yes",
    localForwards: raw2.localforward ?? [],
    remoteForwards: raw2.remoteforward ?? [],
    dynamicForwards: raw2.dynamicforward ?? [],
    tunnel: one2("tunnel") ?? "false",
    strictHostKeyChecking: one2("stricthostkeychecking") ?? "ask",
    userKnownHostsFiles: raw2.userknownhostsfile ?? [],
    remoteCommand: one2("remotecommand"),
    requestTty: one2("requesttty") ?? "auto",
    raw: raw2
  };
}
function execSshG(clientPath, env2) {
  return (args) => new Promise((resolve10) => {
    execFile10(clientPath, ["-G", ...args], { timeout: 1e4, windowsHide: !0, env: env2, maxBuffer: 1 << 20 }, (err, stdout, stderr) => {
      let code = err ? typeof err.code == "number" ? err.code : 1 : 0;
      resolve10({ stdout: String(stdout ?? ""), stderr: String(stderr ?? ""), exitCode: code });
    });
  });
}
function sshGArgs(conn) {
  let args = [];
  return conn.port && args.push("-p", String(conn.port)), conn.identityFile && args.push("-i", conn.identityFile), args.push("--", conn.sshHost), args;
}
async function resolveSshConfig(run3, conn) {
  let r = await run3(sshGArgs(conn));
  if (r.exitCode !== 0 || !r.stdout.trim())
    throw new SshFailure("SSH_FAILED", "ssh -G failed", { detail: (r.stderr || r.stdout).slice(-1e3) || null, params: { host: conn.sshHost } });
  return parseSshG(r.stdout);
}
function parseProxyJump(value) {
  return !value || value === "none" ? [] : value.split(",").map((s) => s.trim()).filter(Boolean).map((raw2) => {
    let s = raw2.replace(/^ssh:\/\//, ""), { user, host: rest2 } = splitSshHost(s), host = rest2, port3 = null, v62 = /^\[(.+)\](?::(\d+))?$/.exec(rest2);
    if (v62)
      host = v62[1], port3 = v62[2] ? Number(v62[2]) : null;
    else {
      let m = /^(.*):(\d+)$/.exec(rest2);
      m && (host = m[1], port3 = Number(m[2]));
    }
    return { user, host, port: port3, raw: raw2 };
  });
}
function proxyCommandHops(command) {
  if (!command) return { hops: [], verifiable: !0 };
  let tokens = command.match(/"[^"]*"|'[^']*'|\S+/g)?.map((t2) => t2.replace(/^["']|["']$/g, "")) ?? [], i = tokens[0] === "exec" ? 1 : 0;
  if (i >= tokens.length || !/(^|[\\/])ssh(\.exe)?$/i.test(tokens[i])) return { hops: [], verifiable: !1 };
  let verifiable = !0, user = null, port3 = null, hostOverride = null, jumpSpec = null, dest = null, option = (kv2) => {
    let m = /^\s*([A-Za-z]+)\s*(?:=\s*|\s+)(.*?)\s*$/.exec(kv2);
    if (!m) {
      verifiable = !1;
      return;
    }
    let value = m[2];
    switch (m[1].toLowerCase()) {
      case "proxyjump":
        jumpSpec = value;
        break;
      case "hostname":
        hostOverride = value;
        break;
      case "user":
        user = value;
        break;
      case "port":
        port3 = Number(value) || null;
        break;
      case "proxycommand":
        value.toLowerCase() !== "none" && (verifiable = !1);
        break;
      default:
        break;
    }
  }, valueOption = (letter, value) => {
    switch (letter) {
      case "o":
        option(value);
        break;
      case "J":
        jumpSpec = value;
        break;
      case "l":
        user = value;
        break;
      case "p":
        port3 = Number(value) || null;
        break;
      case "F":
        verifiable = !1;
        break;
      default:
        break;
    }
  };
  for (i += 1; i < tokens.length; i++) {
    let t2 = tokens[i];
    if (t2 === "--") {
      dest === null && (dest = tokens[i + 1] ?? null);
      break;
    }
    if (t2.length > 1 && t2.startsWith("-")) {
      for (let k2 = 1; k2 < t2.length; k2++) {
        let letter = t2[k2];
        if (!SSH_VALUE_LETTERS.has(letter)) continue;
        let value = t2.length > k2 + 1 ? t2.slice(k2 + 1) : tokens[++i];
        value === void 0 ? verifiable = !1 : valueOption(letter, value);
        break;
      }
      continue;
    }
    if (dest === null) {
      dest = t2;
      continue;
    }
    break;
  }
  if (dest === null) return { hops: [], verifiable: !1 };
  let hops = jumpSpec ? parseProxyJump(jumpSpec) : [], split = splitSshHost(dest), last2 = { user: split.user ?? user, host: split.host, port: port3, raw: dest };
  hostOverride !== null && (last2.hostname = hostOverride), hops.push(last2);
  for (let h of hops) (/%/.test(h.host) || /%/.test(h.hostname ?? "")) && (verifiable = !1);
  return { hops, verifiable };
}
function proxyCommandJump(command) {
  return proxyCommandHops(command).hops.at(-1) ?? null;
}
function openSshEndpoint(conn, resolved) {
  let jumps = parseProxyJump(resolved.proxyJump), pc2 = jumps.length ? { hops: [], verifiable: !0 } : proxyCommandHops(resolved.proxyCommand);
  return {
    client: "openssh",
    destination: conn.sshHost,
    hostname: resolved.hostname || splitSshHost(conn.sshHost).host,
    user: resolved.user ?? splitSshHost(conn.sshHost).user,
    portArg: conn.port,
    effectivePort: conn.port ?? resolved.port,
    extraIdentity: conn.identityFile,
    configConnectTimeout: resolved.connectTimeout,
    jumps: jumps.length ? jumps : pc2.hops,
    proxyCommand: resolved.proxyCommand,
    proxyCommandVerifiable: pc2.verifiable,
    viaJumpOrProxy: jumps.length > 0 || !!resolved.proxyCommand
  };
}
function builtinEndpoint(conn, resolved, env2) {
  let split = splitSshHost(conn.sshHost);
  if (resolved?.proxyJump)
    throw new SshFailure("PROXYJUMP_UNSUPPORTED", "built-in client cannot use ProxyJump", { params: { host: conn.sshHost, proxyJump: resolved.proxyJump } });
  if (resolved?.proxyCommand && !env2.shOnPath)
    throw new SshFailure("PROXYCOMMAND_NEEDS_SH", "built-in client needs sh for ProxyCommand", { params: { host: conn.sshHost } });
  let notices = [];
  resolved?.certificateFiles.length && notices.push("certificate_ignored");
  let identityFiles = resolved?.identityFiles ?? [];
  return conn.identityFile && (identityFiles.length && notices.push("identity_replaced"), identityFiles = [conn.identityFile]), {
    client: "builtin",
    hostname: resolved?.hostname || split.host,
    user: resolved?.user ?? split.user ?? env2.localUser ?? os10.userInfo().username,
    port: conn.port ?? resolved?.port ?? 22,
    identityFiles,
    connectTimeout: resolved?.connectTimeout ?? null,
    proxyCommand: resolved?.proxyCommand ?? null,
    notices
  };
}
function forwardingFindings(resolved) {
  let out2 = [];
  resolved.forwardAgent && resolved.forwardAgent !== "no" && out2.push({ setting: "forwardagent", value: resolved.forwardAgent }), resolved.forwardX11 && out2.push({ setting: "forwardx11", value: "yes" });
  for (let v10 of resolved.localForwards) out2.push({ setting: "localforward", value: v10 });
  for (let v10 of resolved.remoteForwards) out2.push({ setting: "remoteforward", value: v10 });
  for (let v10 of resolved.dynamicForwards) out2.push({ setting: "dynamicforward", value: v10 });
  return resolved.tunnel && !/^(false|no)$/i.test(resolved.tunnel) && out2.push({ setting: "tunnel", value: resolved.tunnel }), out2;
}
let MULTI_SPACE_KEYS, SSH_VALUE_LETTERS;


    MULTI_SPACE_KEYS = /* @__PURE__ */ new Set(["userknownhostsfile", "globalknownhostsfile", "sendenv", "setenv"]);
    SSH_VALUE_LETTERS = new Set("bceilmopBDEFIJLOPQRSwW".split(""));

export { MULTI_SPACE_KEYS, SSH_VALUE_LETTERS, builtinEndpoint, execSshG, forwardingFindings, openSshEndpoint, parseProxyJump, parseSshG, proxyCommandHops, proxyCommandJump, resolveSshConfig, sshGArgs, ssh_config_exports };
