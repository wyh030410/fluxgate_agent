// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function shellPrefixRule(tool4, command) {
  let cmd = command.trim();
  if (!cmd || cmd.length > 500 || /[\r\n;|&<>`]/.test(cmd) || cmd.includes("$(") || cmd.includes("${")) return null;
  let words2 = cmd.split(/\s+/), first2 = words2[0];
  if (!PLAIN_WORD.test(first2) || /[\\/=]/.test(first2)) return null;
  let name40 = first2.toLowerCase().replace(/\.(exe|cmd|bat|ps1)$/, "");
  if (RUN_ANYTHING.has(name40))
    return /[()]/.test(cmd) ? null : `${tool4}(${cmd})`;
  let prefix = [first2];
  return SUBCOMMAND_TOOLS.has(name40) && words2[1] && PLAIN_WORD.test(words2[1]) && !words2[1].startsWith("-") && (prefix.push(words2[1]), SCRIPT_RUNNERS.has(words2[1].toLowerCase()) && words2[2] && PLAIN_WORD.test(words2[2]) && !words2[2].startsWith("-") && prefix.push(words2[2])), `${tool4}(${prefix.join(" ")}:*)`;
}
function mcpParts(toolName) {
  let m = /^mcp__([A-Za-z0-9_-]+?)__([A-Za-z0-9_.-]+)$/.exec(toolName);
  return m ? { server: m[1], tool: m[2] } : null;
}
/** An allow rule for MCP tools (one tool, a whole server, or with *) covers this tool. */
function mcpRuleCovers(rule, toolName) {
  let name40 = rule.split("(")[0].trim();
  if (!name40.startsWith("mcp__") || !toolName.startsWith("mcp__")) return !1;
  return name40.includes("*") ? new RegExp(`^${name40.split("*").map((p) => p.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*")}$`).test(toolName) : toolName === name40 || toolName.startsWith(`${name40}__`);
}
function alwaysRulesFor(req2) {
  if (req2.suppressAlways || req2.risk === "dangerous" || req2.risk === "outside_workspace") return { ok: !1, hint: "always_not_offered" };
  let concrete = req2.suggestions.filter((r) => !(r === req2.toolName && (SHELL_TOOLS.has(r) || r === "WebFetch")));
  if (concrete.length > 0) return { ok: !0, rules: concrete };
  let input2 = req2.input && typeof req2.input == "object" ? req2.input : {};
  if (SHELL_TOOLS.has(req2.toolName)) {
    let rule = typeof input2.command == "string" ? shellPrefixRule(req2.toolName, input2.command) : null;
    return rule ? { ok: !0, rules: [rule] } : { ok: !1, hint: "always_needs_rule" };
  }
  if (req2.toolName === "WebFetch") {
    try {
      let url2 = new URL(String(input2.url ?? ""));
      if ((url2.protocol === "http:" || url2.protocol === "https:") && url2.hostname) return { ok: !0, rules: [`WebFetch(domain:${url2.hostname.toLowerCase()})`] };
    } catch {
    }
    return { ok: !1, hint: "always_needs_rule" };
  }
  let mcp3 = mcpParts(req2.toolName);
  return mcp3 ? req2.alwaysScope === "mcp_tool" ? { ok: !0, rules: [`mcp__${mcp3.server}__${mcp3.tool}`] } : req2.alwaysScope === "mcp_server" ? { ok: !0, rules: [`mcp__${mcp3.server}`] } : { ok: !1, hint: "always_scope_required" } : { ok: !1, hint: "always_needs_rule" };
}
function previewAlwaysRules(req2) {
  let mcp3 = !req2.suppressAlways && req2.suggestions.length === 0 && req2.risk !== "dangerous" && req2.risk !== "outside_workspace" ? mcpParts(req2.toolName) : null;
  if (mcp3) return [`mcp__${mcp3.server}__${mcp3.tool}`, `mcp__${mcp3.server}`];
  let r = alwaysRulesFor(req2);
  return r.ok ? r.rules : null;
}
let SHELL_TOOLS, RUN_ANYTHING, SUBCOMMAND_TOOLS, SCRIPT_RUNNERS, PLAIN_WORD;

    SHELL_TOOLS = /* @__PURE__ */ new Set(["Bash", "PowerShell"]), RUN_ANYTHING = /* @__PURE__ */ new Set([
      "node",
      "nodejs",
      "python",
      "python3",
      "py",
      "pythonw",
      "bash",
      "sh",
      "zsh",
      "dash",
      "fish",
      "pwsh",
      "powershell",
      "cmd",
      "perl",
      "ruby",
      "php",
      "lua",
      "deno",
      "bun",
      "bunx",
      "npx",
      "pnpx",
      "tsx",
      "ts-node",
      "env",
      "sudo",
      "su",
      "doas",
      "xargs",
      "eval",
      "exec",
      "source",
      ".",
      "iex",
      "invoke-expression",
      "invoke-command",
      "icm",
      "start",
      "start-process",
      "saps",
      "wsl",
      "ssh",
      "scp",
      "sftp",
      "curl",
      "wget",
      "iwr",
      "irm",
      "invoke-webrequest",
      "invoke-restmethod",
      "nc",
      "ncat",
      "socat",
      "rm",
      "del",
      "erase",
      "rd",
      "rmdir",
      "remove-item",
      "ri",
      "format",
      "diskpart",
      "reg",
      "schtasks",
      "sc",
      "net",
      "netsh",
      "powershell_ise",
      "mshta",
      "rundll32",
      "regsvr32",
      "cscript",
      "wscript",
      "msiexec",
      "git-bash"
    ]), SUBCOMMAND_TOOLS = /* @__PURE__ */ new Set([
      "git",
      "npm",
      "pnpm",
      "yarn",
      "cargo",
      "go",
      "docker",
      "kubectl",
      "dotnet",
      "pip",
      "pip3",
      "gradle",
      "gradlew",
      "mvn",
      "gh",
      "uv",
      "poetry",
      "conda",
      "rustup",
      "flutter",
      "dart",
      "composer",
      "bundle",
      "rails",
      "swift",
      "make",
      "cmake",
      "turbo",
      "nx"
    ]), SCRIPT_RUNNERS = /* @__PURE__ */ new Set(["run", "run-script", "exec", "test", "x"]), PLAIN_WORD = /^[A-Za-z0-9][A-Za-z0-9._:@+-]*$/;

export { PLAIN_WORD, RUN_ANYTHING, SCRIPT_RUNNERS, SHELL_TOOLS, SUBCOMMAND_TOOLS, alwaysRulesFor, mcpParts, mcpRuleCovers, previewAlwaysRules, shellPrefixRule };
