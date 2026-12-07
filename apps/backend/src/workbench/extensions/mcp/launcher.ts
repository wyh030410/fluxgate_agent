// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import path73 from "node:path";
function base6(cmd) {
  return path73.win32.basename(path73.posix.basename(cmd)).toLowerCase().replace(/\.(cmd|exe|bat|ps1)$/, "");
}
function parseNpmSpec(spec) {
  if (typeof spec != "string" || !spec || spec.length > 284 || /^(?:[a-z]+:|\.|\/|\\|[A-Za-z]:)/.test(spec) && !spec.startsWith("@")) return null;
  let at2 = spec.startsWith("@") ? spec.indexOf("@", 1) : spec.indexOf("@"), name40 = at2 > 0 ? spec.slice(0, at2) : spec, version4 = at2 > 0 ? spec.slice(at2 + 1) : null;
  return !NPM_NAME_RE.test(name40) || version4 !== null && (!version4 || !NPM_VERSION_RE.test(version4)) ? null : { name: name40, version: version4 };
}
function parseNpx(args) {
  let pkg2 = null, i = 0;
  for (; i < args.length; i++) {
    let a = args[i];
    if (a === "--") {
      i++;
      break;
    }
    if (a.startsWith("-")) {
      if (a === "-p" || a === "--package") {
        pkg2 = args[i + 1] ?? null, i++;
        continue;
      }
      if (a.startsWith("--package=")) {
        pkg2 = a.slice(10);
        continue;
      }
      if (NPX_VALUE_FLAGS.has(a)) {
        i++;
        continue;
      }
      continue;
    }
    break;
  }
  if (i >= args.length && !pkg2) return null;
  let spec = pkg2 ?? args[i], rest2 = args.slice(i + 1), parsed = parseNpmSpec(spec);
  return parsed ? { kind: "npx", package: parsed.name, version: parsed.version, spec, serverArgs: rest2 } : { kind: "unmanaged", tool: "npx" };
}
function detectLauncher(command, args) {
  if (!command) return null;
  let cmd = base6(command), rest2 = [...args];
  if (cmd === "cmd" && rest2.length > 0 && /^\/c$/i.test(rest2[0])) {
    if (rest2.length < 2) return null;
    cmd = base6(rest2[1]), rest2 = rest2.slice(2);
  }
  return cmd === "npx" ? parseNpx(rest2) : cmd === "pnpx" || cmd === "bunx" || cmd === "uvx" ? { kind: "unmanaged", tool: cmd } : (cmd === "pnpm" || cmd === "yarn" || cmd === "bun") && rest2[0] === "dlx" ? { kind: "unmanaged", tool: `${cmd} dlx` } : cmd === "bun" && rest2[0] === "x" ? { kind: "unmanaged", tool: "bun x" } : cmd === "pipx" && rest2[0] === "run" ? { kind: "unmanaged", tool: "pipx run" } : cmd === "npm" && (rest2[0] === "exec" || rest2[0] === "x") ? parseNpx(rest2.slice(1)) : null;
}
let NPM_NAME_RE, NPM_VERSION_RE, NPX_VALUE_FLAGS;

    NPM_NAME_RE = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/, NPM_VERSION_RE = /^[A-Za-z0-9.^~<>=*|+ x-]{1,64}$/;
    NPX_VALUE_FLAGS = /* @__PURE__ */ new Set(["-p", "--package", "--cache", "--registry", "--userconfig", "--prefix", "-c", "--call", "--node-options"]);

export { NPM_NAME_RE, NPM_VERSION_RE, NPX_VALUE_FLAGS, base6, detectLauncher, parseNpmSpec, parseNpx };
