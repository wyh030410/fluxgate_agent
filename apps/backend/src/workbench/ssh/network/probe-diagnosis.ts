// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function detectProbeLines(logLines, opensshRange) {
  let matches = [];
  for (let line of logLines)
    for (let p of PROBE_PATTERNS) {
      let m = p.re.exec(line);
      if (m) {
        matches.push({
          opensshRange: opensshRange ?? null,
          line,
          remoteIp: m[1] ?? null,
          closedBeforeLogin: p.closedBeforeLogin
        });
        break;
      }
    }
  let probeCount = matches.filter((m) => m.closedBeforeLogin).length, authFailCount = matches.filter((m) => !m.closedBeforeLogin).length, explanation = buildProbeExplanation(probeCount, authFailCount, opensshRange);
  return {
    matches,
    explanation,
    otherSourcesNote: matches.length > 0 ? "These log lines are normal internet background noise. No alarm is needed unless you see repeated failures for a valid username, which may indicate a targeted attack." : null
  };
}
function buildProbeExplanation(probeCount, authFailCount, opensshRange) {
  if (probeCount === 0 && authFailCount === 0)
    return ["No pre-login probe or failed authentication lines detected in the provided log sample."];
  let lines = [];
  return probeCount > 0 && lines.push(
    `Found ${probeCount} pre-login probe line${probeCount === 1 ? "" : "s"}.`,
    "These are connections that were closed or reset before any authentication was attempted. They are typical of automated SSH banner scanners that scan the internet for open SSH ports. No password was guessed; your server responded with the SSH banner and the scanner moved on.",
    "This is normal internet background noise. No action is required unless the volume is overwhelming your server resources (see fail2ban / PerSourcePenalty guidance below)."
  ), authFailCount > 0 && lines.push(
    "",
    `Found ${authFailCount} failed authentication attempt${authFailCount === 1 ? "" : "s"}.`,
    "Failed password or key attempts indicate the remote host tried to authenticate and was rejected. If the attempts target a valid username with repeated tries, consider enabling fail2ban or " + (opensshRange ? "OpenSSH PerSourcePenalty (requires OpenSSH 9.8+)" : "OpenSSH PerSourcePenalty") + " to slow brute-force attempts.",
    "Using public-key authentication only (`PasswordAuthentication no` in sshd_config) eliminates password brute-force risk entirely."
  ), lines;
}
function parseOpenSshVersion(versionString) {
  let m = /OpenSSH[_\s](\d+)\.(\d+)/i.exec(versionString);
  return m ? { major: parseInt(m[1], 10), minor: parseInt(m[2], 10) } : null;
}
function supportsPerSourcePenalty(versionString) {
  let v10 = parseOpenSshVersion(versionString);
  return v10 ? v10.major > 9 || v10.major === 9 && v10.minor >= 8 : !1;
}
function buildFail2banGuidance(sshVersionString, platform2) {
  let perSourceAvailable = sshVersionString ? supportsPerSourcePenalty(sshVersionString) : null, mode = detectFail2banMode(null), recommendedApproach = perSourceAvailable === !0 ? "per_source_penalty" : "fail2ban", perSourceSnippet = `# In /etc/ssh/sshd_config (OpenSSH 9.8+):
PerSourcePenalties yes
# Default thresholds are reasonable; a custom example:
# PerSourceNetBlockSize 32/128  # block /32 IPv4, /128 IPv6`, fail2banJailSnippet = `# /etc/fail2ban/jail.local
[sshd]
enabled  = true
port     = ssh
logpath  = %(sshd_log)s
maxretry = 5
findtime = 10m
bantime  = 1h`, fail2banInstall = platform2 === "linux" ? `# Debian/Ubuntu: sudo apt install fail2ban
# RHEL/CentOS: sudo dnf install fail2ban` : platform2 === "darwin" ? "# macOS: brew install fail2ban  (then configure LaunchDaemon)" : "# Install fail2ban for your platform (not available on Windows natively; use PerSourcePenalty instead)", guidance = [];
  return perSourceAvailable === !0 ? guidance.push(
    "Your OpenSSH version supports PerSourcePenalty (9.8+). This is the recommended approach: it is built into OpenSSH and requires no additional software.",
    "Enable it by adding `PerSourcePenalties yes` to your sshd_config and restarting sshd.",
    "PerSourcePenalty adds an exponential back-off delay for rapid repeated connection attempts from the same IP. It does not ban IPs permanently \u2014 only delays them.",
    "If you also want permanent bans, combine with fail2ban (see below)."
  ) : perSourceAvailable === !1 ? guidance.push(
    "Your OpenSSH version does not support PerSourcePenalty (requires 9.8+). Use fail2ban for rate-limiting SSH connection attempts."
  ) : guidance.push(
    "PerSourcePenalty requires OpenSSH 9.8+. Check your server SSH version with `ssh -V` on the server. If 9.8+, use PerSourcePenalty; otherwise use fail2ban."
  ), guidance.push(
    "",
    "Important: login-attempt penalty settings should always stay enabled. PasswordAuthentication is off by default on many distros; keep it off if possible. `PermitRootLogin no` or `PermitRootLogin prohibit-password` is strongly recommended."
  ), {
    mode,
    recommendedApproach,
    perSourceAvailable,
    perSourceConfigSnippet: perSourceSnippet,
    fail2banJailSnippet,
    fail2banInstallHint: fail2banInstall,
    guidance
  };
}
function detectFail2banMode(statusLine) {
  return statusLine ? /aggressive/i.test(statusLine) ? "aggressive" : /normal|enabled/i.test(statusLine) ? "normal" : "unknown" : "unknown";
}
let PROBE_PATTERNS;

    PROBE_PATTERNS = [
      {
        re: /Connection closed by ((?:\d{1,3}\.){3}\d{1,3}|[0-9a-fA-F:]+(?:::\S+)?)\s+(?:port\s+\d+\s+)?(?:\[preauth\]|\(preauth\))/,
        closedBeforeLogin: !0,
        description: "Connection dropped by the client at pre-auth stage (typical scanner behaviour)"
      },
      {
        re: /Connection reset by ((?:\d{1,3}\.){3}\d{1,3}|[0-9a-fA-F:]+(?:::\S+)?)\s+(?:port\s+\d+\s+)?(?:\[preauth\]|\(preauth\))/,
        closedBeforeLogin: !0,
        description: "TCP RST received before authentication (banner-only probe)"
      },
      {
        re: /Received disconnect from ((?:\d{1,3}\.){3}\d{1,3}|[0-9a-fA-F:]+(?:::\S+)?)\s+(?:port\s+\d+)?\s*:\s*\d+:.*(?:\[preauth\]|\(preauth\))/,
        closedBeforeLogin: !0,
        description: "SSH disconnect packet received before the user logged in"
      },
      {
        re: /Invalid user \S+ from ((?:\d{1,3}\.){3}\d{1,3}|[0-9a-fA-F:]+(?:::\S+)?)/,
        closedBeforeLogin: !1,
        description: "Login attempt with a non-existent username (credential stuffing or brute-force scan)"
      },
      {
        re: /Failed (?:password|publickey|keyboard-interactive) for (?:invalid user )?\S+ from ((?:\d{1,3}\.){3}\d{1,3}|[0-9a-fA-F:]+(?:::\S+)?)/,
        closedBeforeLogin: !1,
        description: "Failed authentication attempt from this IP"
      }
    ];

export { PROBE_PATTERNS, buildFail2banGuidance, buildProbeExplanation, detectFail2banMode, detectProbeLines, parseOpenSshVersion, supportsPerSourcePenalty };
