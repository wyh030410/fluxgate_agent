// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { splitSshHost } from "../connection-form";
import { parseProxyJump, resolveSshConfig } from "../ssh-config";

function normalizeAllowlistHost(raw2) {
  let h = raw2.trim().toLowerCase();
  return h.startsWith("[") && h.endsWith("]") && (h = h.slice(1, -1)), h.endsWith(".") && (h = h.slice(0, -1)), h;
}
function matchesSshHostPattern(hostname3, rawPattern) {
  let host = normalizeAllowlistHost(hostname3), pat2 = normalizeAllowlistHost(rawPattern);
  if (!host || !pat2 || pat2.includes("@")) return !1;
  if (pat2 === "*") return !0;
  if (pat2.startsWith("*.")) {
    let root2 = pat2.slice(2);
    return !root2 || root2.includes("*") ? !1 : host === root2 || host.endsWith(`.${root2}`);
  }
  return host === pat2;
}
function isHostAllowedByList(hostname3, allowlist) {
  if (allowlist.length === 0) return !1;
  for (let pattern2 of allowlist)
    if (matchesSshHostPattern(hostname3, pattern2)) return !0;
  return !1;
}
function splitProxyCommand(command) {
  let tokens = [], cur = "", inWord = !1, quote = null, unsafe = !1;
  for (let ch2 of command) {
    if (quote) {
      if (ch2 === quote) {
        quote = null;
        continue;
      }
      quote === '"' && (ch2 === "$" || ch2 === "`") && (unsafe = !0), cur += ch2;
      continue;
    }
    if (ch2 === '"' || ch2 === "'") {
      quote = ch2, inWord = !0;
      continue;
    }
    if (/\s/.test(ch2)) {
      inWord && (tokens.push(cur), cur = "", inWord = !1);
      continue;
    }
    /[;|&<>`$()]/.test(ch2) && (unsafe = !0), cur += ch2, inWord = !0;
  }
  return quote && (unsafe = !0), inWord && tokens.push(cur), { tokens, unsafe };
}
function parseSshOptionArg(raw2) {
  let m = /^\s*([A-Za-z][A-Za-z0-9]*)\s*(?:=\s*|\s+)(.*?)\s*$/s.exec(raw2);
  return m ? { key: m[1].toLowerCase(), value: m[2] } : null;
}
function hasPercentToken(v10) {
  return v10.includes("%");
}
function parseSshProxyCommandJumps(command, depth = 0) {
  let trimmed = (command ?? "").trim();
  if (!trimmed || trimmed.toLowerCase() === "none") return { kind: "none", hops: [] };
  let words2 = splitProxyCommand(trimmed), tokens = words2.tokens;
  if (tokens.length === 0) return { kind: "none", hops: [] };
  let progIdx = tokens[0] === "exec" ? 1 : 0, prog = tokens[progIdx];
  if (!prog || !/(^|[\\/])ssh(\.exe)?$/i.test(prog))
    return { kind: "non_ssh", hops: [] };
  let hasW = !1, user = null, port3 = null, dashJHops = [], destinationToken = null, hostnameOverride = null, uncertain = words2.unsafe, addJumpSpec = (value) => {
    if (value.toLowerCase() === "none") return;
    let hops = parseProxyJump(value);
    (hops.length === 0 || hasPercentToken(value)) && (uncertain = !0), dashJHops.push(...hops);
  }, applyOption = (raw2) => {
    let opt = parseSshOptionArg(raw2);
    if (!opt) {
      uncertain = !0;
      return;
    }
    let value = opt.value;
    if (opt.key === "proxyjump") {
      addJumpSpec(value);
      return;
    }
    if (opt.key === "proxycommand") {
      if (value.toLowerCase() === "none") return;
      if (depth >= 8) {
        uncertain = !0;
        return;
      }
      let nested = parseSshProxyCommandJumps(value, depth + 1);
      (nested.kind !== "ssh_w" || nested.uncertain) && (uncertain = !0), dashJHops.push(...nested.hops);
      return;
    }
    if (opt.key === "hostname") {
      if (!value || hasPercentToken(value)) {
        uncertain = !0;
        return;
      }
      hostnameOverride = value;
      return;
    }
    UNJUDGEABLE_SSH_OPTIONS.has(opt.key) && (uncertain = !0);
  }, applyValueOption = (letter, value) => {
    switch (letter) {
      case "o":
        applyOption(value);
        break;
      case "J":
        addJumpSpec(value);
        break;
      case "l":
        user = value || null;
        break;
      case "p":
        port3 = Number(value) || null;
        break;
      case "W":
        hasW = !0;
        break;
      // An alternate config file can remap every host: the route cannot be judged statically.
      case "F":
        uncertain = !0;
        break;
      default:
        break;
    }
  };
  for (let i = progIdx + 1; i < tokens.length; i++) {
    let t2 = tokens[i];
    if (t2 === "--") {
      i + 1 < tokens.length && !destinationToken && (destinationToken = tokens[i + 1]);
      break;
    }
    if (t2.length > 1 && t2.startsWith("-")) {
      for (let k2 = 1; k2 < t2.length; k2++) {
        let letter = t2[k2];
        if (!SSH_VALUE_LETTERS2.has(letter)) continue;
        let value = t2.length > k2 + 1 ? t2.slice(k2 + 1) : tokens[++i];
        value === void 0 ? uncertain = !0 : applyValueOption(letter, value);
        break;
      }
      continue;
    }
    destinationToken || (destinationToken = t2);
  }
  if (!hasW || !destinationToken)
    return { kind: "non_ssh", hops: [] };
  let cleaned = destinationToken.replace(/^ssh:\/\//, ""), split = splitSshHost(cleaned), host = split.host, hostPort = port3, v62 = /^\[(.+)\](?::(\d+))?$/.exec(host);
  if (v62)
    host = v62[1], v62[2] && (hostPort = Number(v62[2]));
  else {
    let m = /^(.*):(\d+)$/.exec(host);
    m && (host = m[1], hostPort = Number(m[2]));
  }
  hasPercentToken(destinationToken) && (uncertain = !0);
  let finalHop = {
    user: split.user ?? user,
    host,
    port: hostPort,
    raw: destinationToken,
    // S-71: `-o HostName=x` makes the jump ssh connect to x (config is still read for the alias).
    ...hostnameOverride ? { hostnameOverride } : {}
  };
  return {
    kind: "ssh_w",
    hops: [...dashJHops, finalHop],
    ...uncertain ? { uncertain: !0 } : {}
  };
}
function extractImmediateJumpHops(resolved) {
  let pj2 = parseProxyJump(resolved.proxyJump);
  if (pj2.length > 0)
    return { hops: pj2, nonSshProxyCommand: !1 };
  let pc2 = parseSshProxyCommandJumps(resolved.proxyCommand);
  return {
    hops: pc2.hops,
    // S-71: parts we could not judge statically get the same notice as a non-ssh ProxyCommand.
    nonSshProxyCommand: pc2.kind === "non_ssh" || pc2.uncertain === !0
  };
}
async function resolveRecursiveJumpChain(runG, targetResolved, maxDepth = 16) {
  let visited = /* @__PURE__ */ new Set(), nonSshProxyCommand = !1;
  async function expandLine(resolved, depth) {
    if (depth >= maxDepth) return [];
    let immediate = extractImmediateJumpHops(resolved);
    if (immediate.nonSshProxyCommand && (nonSshProxyCommand = !0), immediate.hops.length === 0) return [];
    let out2 = [];
    for (let idx = 0; idx < immediate.hops.length; idx++) {
      let hop = immediate.hops[idx], queryTarget = hop.user ? `${hop.user}@${hop.host}` : hop.host, hopResolved = null;
      try {
        hopResolved = await resolveSshConfig(runG, { sshHost: queryTarget, port: null, identityFile: null });
      } catch {
        hopResolved = null;
      }
      let resolvedHostname = hop.hostnameOverride || hopResolved?.hostname || hop.host;
      if (idx === 0 && hopResolved) {
        let key = `${queryTarget.toLowerCase()}->${resolvedHostname.toLowerCase()}`;
        if (!visited.has(key)) {
          visited.add(key);
          let upstream = await expandLine(hopResolved, depth + 1);
          out2.push(...upstream);
        }
      }
      out2.push({
        raw: hop.raw,
        user: hop.user,
        host: hop.host,
        port: hop.port,
        resolvedHostname
      });
    }
    return out2;
  }
  return { hops: await expandLine(targetResolved, 0), nonSshProxyCommand };
}
async function checkHostAndJumpsAllowlist(input2) {
  let targetResolved = await resolveSshConfig(input2.runG, input2.conn), targetHostname = targetResolved.hostname || splitSshHost(input2.conn.sshHost).host, chain2 = await resolveRecursiveJumpChain(input2.runG, targetResolved), restricted = input2.allowlist !== null, patterns = input2.allowlist ? [...input2.allowlist] : [], sshDisabled = restricted && patterns.length === 0, notices = [
    "allowlist_not_bash_restriction",
    "allowlist_not_egress_firewall"
  ];
  chain2.nonSshProxyCommand && notices.push("non_ssh_proxy_command"), restricted && patterns.length > 0 && notices.push("jump_host_can_run_sessions");
  let settingPhrase = input2.isComputerLocalSource ? "managed settings on this computer" : "your organization's managed settings", jumpResults = chain2.hops.map((h) => ({
    ...h,
    allowed: !restricted || isHostAllowedByList(h.resolvedHostname, patterns)
  })), targetAllowed = !restricted || isHostAllowedByList(targetHostname, patterns);
  if (sshDisabled)
    return {
      allowed: !1,
      restricted: !0,
      sshDisabled: !0,
      patterns,
      source: input2.allowlistSource ?? null,
      sourceLabel: input2.allowlistSourceLabel ?? null,
      target: { destination: input2.conn.sshHost, resolvedHostname: targetHostname, allowed: !1 },
      jumps: jumpResults,
      blockedHost: targetHostname,
      blockedRole: "target",
      errorMessage: `SSH sessions are disabled by ${settingPhrase}.`,
      notices
    };
  let badJump = jumpResults.find((j10) => !j10.allowed);
  return badJump ? {
    allowed: !1,
    restricted,
    sshDisabled: !1,
    patterns,
    source: input2.allowlistSource ?? null,
    sourceLabel: input2.allowlistSourceLabel ?? null,
    target: { destination: input2.conn.sshHost, resolvedHostname: targetHostname, allowed: targetAllowed },
    jumps: jumpResults,
    blockedHost: badJump.resolvedHostname,
    blockedRole: "jump",
    errorMessage: `SSH host "${badJump.resolvedHostname}" is not allowed by ${settingPhrase}. It is a jump host on the way to "${input2.conn.sshHost}".`,
    notices
  } : targetAllowed ? {
    allowed: !0,
    restricted,
    sshDisabled: !1,
    patterns,
    source: input2.allowlistSource ?? null,
    sourceLabel: input2.allowlistSourceLabel ?? null,
    target: { destination: input2.conn.sshHost, resolvedHostname: targetHostname, allowed: !0 },
    jumps: jumpResults,
    blockedHost: null,
    blockedRole: null,
    errorMessage: null,
    notices
  } : {
    allowed: !1,
    restricted,
    sshDisabled: !1,
    patterns,
    source: input2.allowlistSource ?? null,
    sourceLabel: input2.allowlistSourceLabel ?? null,
    target: { destination: input2.conn.sshHost, resolvedHostname: targetHostname, allowed: !1 },
    jumps: jumpResults,
    blockedHost: targetHostname,
    blockedRole: "target",
    errorMessage: `SSH host "${targetHostname}" is not allowed by ${settingPhrase}.`,
    notices
  };
}
let SSH_VALUE_LETTERS2, UNJUDGEABLE_SSH_OPTIONS;


    SSH_VALUE_LETTERS2 = new Set("bceilmopBDEFIJLOPQRSwW".split(""));
    UNJUDGEABLE_SSH_OPTIONS = /* @__PURE__ */ new Set(["canonicalizehostname", "canonicaldomains", "canonicalizepermittedcnames", "canonicalizefallbacklocal", "canonicalizemaxdots", "include", "match", "host"]);

export { SSH_VALUE_LETTERS2, UNJUDGEABLE_SSH_OPTIONS, checkHostAndJumpsAllowlist, extractImmediateJumpHops, hasPercentToken, isHostAllowedByList, matchesSshHostPattern, normalizeAllowlistHost, parseSshOptionArg, parseSshProxyCommandJumps, resolveRecursiveJumpChain, splitProxyCommand };
