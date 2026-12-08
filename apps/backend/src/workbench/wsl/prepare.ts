// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { sanitizeEngineConfigDir } from "../env";
import { WorkbenchError } from "../errors";
import { prepareRemoteEngine } from "../ssh/engine-install";
import { isSshFailure } from "../ssh/errors";
import { evaluatePreflight, runPreflight } from "../ssh/preflight";
import { shQuote } from "../ssh/ssh-args";

import fs36 from "node:fs";
import path42 from "node:path";
function parseWslFacts(stdout) {
  if (!/^FLUXGATE_WSL_END$/m.test(stdout)) return null;
  let kv2 = {};
  for (let m of stdout.matchAll(/^FLUXGATE_WSL ([a-z_]+)=(.*)$/gm)) kv2[m[1]] = m[2].trim();
  let home = kv2.home ?? "";
  if (!/^\/[^\0\n]*$/.test(home) || home.split("/").includes("..")) return null;
  let raw2 = (kv2.netmode ?? "").toLowerCase(), mode = raw2 === "nat" || raw2 === "mirrored" || raw2 === "virtioproxy" || raw2 === "none" ? raw2 : "unknown", gw2 = kv2.gateway && IPV4.test(kv2.gateway) ? kv2.gateway : null, ns2 = kv2.nameserver && IPV4.test(kv2.nameserver) && !kv2.nameserver.startsWith("127.") && kv2.nameserver !== "10.255.255.254" ? kv2.nameserver : null;
  return { home: home.replace(/\/+$/, "") || "/", user: kv2.user || null, network: { mode, hostIp: gw2 ?? ns2 }, procfs: kv2.procfs === "1" };
}
function wslConfigDir(home, accountId, mode) {
  if (!/^[a-z_]+$/.test(mode)) throw new WorkbenchError("INTERNAL", "invalid sign-in mode");
  return `${home.replace(/\/+$/, "")}/.fluxgate/claude-config/${accountId.replace(/[^A-Za-z0-9_-]/g, "-")}/${mode}`;
}
function configReadScript(relDir) {
  if (relDir.startsWith("/") || relDir.split("/").includes("..")) throw new WorkbenchError("INTERNAL", "config folder must be relative to the Linux home");
  return `# FLUXGATE_SCRIPT=wsl_config_read
echo FLUXGATE_READY
umask 077
d="$HOME"/${shQuote(relDir)}
mkdir -p "$d" 2>/dev/null || { echo FLUXGATE_ERR=SERVER_NOT_RUNNABLE; exit 3; }
chmod 700 "$HOME/.fluxgate" "$HOME/.fluxgate/claude-config" "$(dirname "$d")" "$d" 2>/dev/null
for f in ${CONFIG_FILES.join(" ")}; do
  if [ -f "$d/$f" ]; then echo "FLUXGATE_FILE $f $(base64 < "$d/$f" | tr -d '\\n')"; fi
done
echo FLUXGATE_CONFIG_END
`;
}
function wslFailure(err, distro) {
  return err instanceof WorkbenchError ? err : isSshFailure(err) ? new WorkbenchError("ENGINE_START_FAILED", `${err.message} (WSL ${distro})`, { hint: `wsl_${err.code.toLowerCase()}`, detail: err.detail, cause: err }) : new WorkbenchError("ENGINE_START_FAILED", `WSL ${distro} could not be prepared`, { hint: "wsl_prepare_failed", detail: String(err?.message ?? err).slice(0, 300), cause: err });
}
let WSL_FACTS_SCRIPT, IPV4, CONFIG_FILES, WRITE_FILE_SCRIPT, MOVE_FILE_SCRIPT, WslPreparer;






    WSL_FACTS_SCRIPT = `# FLUXGATE_SCRIPT=wsl_facts
echo FLUXGATE_READY
echo "FLUXGATE_WSL home=$HOME"
echo "FLUXGATE_WSL user=$(id -un 2>/dev/null)"
m=$(wslinfo --networking-mode 2>/dev/null | head -n 1)
echo "FLUXGATE_WSL netmode=\${m:-unknown}"
g=$(ip route show default 2>/dev/null | awk '/^default/ {print $3; exit}')
echo "FLUXGATE_WSL gateway=$g"
ns=$(awk '/^nameserver/ {print $2; exit}' /etc/resolv.conf 2>/dev/null)
echo "FLUXGATE_WSL nameserver=$ns"
[ -r /proc/self/environ ] && echo "FLUXGATE_WSL procfs=1"
command -v kill >/dev/null 2>&1 && echo "FLUXGATE_WSL kill=1"
echo FLUXGATE_WSL_END
`, IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;
    CONFIG_FILES = ["settings.json", "settings.local.json", ".claude.json", "config.json"];
    WRITE_FILE_SCRIPT = 'cd "$HOME" || exit 3; umask 077; cat > "$1.fluxgate-new" && mv -f "$1.fluxgate-new" "$1"', MOVE_FILE_SCRIPT = 'cd "$HOME" || exit 3; mv -f "$1" "$2"';
    WslPreparer = class {
      opts;
      ready = /* @__PURE__ */ new Map();
      constructor(opts) {
        this.opts = opts;
      }
      /** Preflight + facts + engine, once per distro (a failure is not cached: the next start tries again). */
      ensure(distro) {
        let p = this.ready.get(distro);
        return p || (p = this.prepare(distro).catch((err) => {
          throw this.ready.delete(distro), wslFailure(err, distro);
        }), this.ready.set(distro, p)), p;
      }
      /** Forget a distro (engine reinstalled, distro reset…). */
      invalidate(distro) {
        this.ready.delete(distro);
      }
      async prepare(distro) {
        let label = `wsl:${distro}`, transport = this.opts.host.transport(distro);
        this.opts.onProgress?.(distro, { step: "preflight" });
        let preflight = await runPreflight(transport, label), bad3 = evaluatePreflight(preflight, label);
        if (bad3) throw bad3;
        if (preflight.os !== "linux") throw new WorkbenchError("ENGINE_START_FAILED", `WSL ${distro} did not report Linux`, { hint: "wsl_unsupported_os", detail: preflight.rawOs });
        this.opts.onProgress?.(distro, { step: "facts" });
        let res = await transport.exec("/bin/sh -s", { stdin: WSL_FACTS_SCRIPT, timeoutMs: 6e4 }), facts = parseWslFacts(res.stdout);
        if (!facts) throw new WorkbenchError("ENGINE_START_FAILED", `WSL ${distro} did not report its home folder`, { hint: "wsl_shell_broken", detail: res.stderr.slice(-300) || null });
        let engine = await prepareRemoteEngine({
          ...this.opts.install,
          transport,
          host: label,
          port: null,
          report: preflight,
          cacheDir: path42.join(this.opts.cacheDir, "wsl"),
          ...this.opts.engineManifest ? { manifest: this.opts.engineManifest } : {},
          onProgress: (p) => this.opts.onProgress?.(distro, p)
        }), enginePath = engine.path.startsWith("~/") ? `${facts.home}/${engine.path.slice(2)}` : engine.path;
        return this.opts.log?.(`wsl ${distro}: engine ${engine.version} ${engine.platform} (${engine.source}), network ${facts.network.mode}${facts.network.hostIp ? ` host ${facts.network.hostIp}` : ""}`), { distro, facts, preflight, engine, enginePath };
      }
      /**
       * Make the isolated config folder exist (700) and clean its settings files with the local runner's
       * rules (AUTH-05). Returns the removed keys per file (for a notification).
       */
      async prepareConfigDir(distro, home, dir) {
        let host = this.opts.host, prefix = `${home.replace(/\/+$/, "")}/`;
        if (!dir.startsWith(prefix)) throw new WorkbenchError("INTERNAL", "the engine settings folder must be inside the Linux home");
        let rel = dir.slice(prefix.length), res = await host.exec(distro, ["/bin/sh", "-s"], { stdin: configReadScript(rel), timeoutMs: 6e4 });
        if (!/^FLUXGATE_CONFIG_END$/m.test(res.stdout))
          throw new WorkbenchError("ENGINE_START_FAILED", `could not prepare the engine settings folder in WSL ${distro}`, { hint: "wsl_config_dir_failed", detail: res.stderr.slice(-300) || null });
        let files = /* @__PURE__ */ new Map();
        for (let m of res.stdout.matchAll(/^FLUXGATE_FILE (\S+) ([A-Za-z0-9+/=]*)$/gm))
          CONFIG_FILES.includes(m[1]) && files.set(m[1], Buffer.from(m[2], "base64"));
        if (files.size === 0) return [];
        let mirrorRoot = path42.join(this.opts.cacheDir, "wsl", "sanitize");
        fs36.mkdirSync(mirrorRoot, { recursive: !0 });
        let mirror = fs36.mkdtempSync(path42.join(mirrorRoot, "cfg-"));
        try {
          for (let [name40, data] of files) fs36.writeFileSync(path42.join(mirror, name40), data, { mode: 384 });
          let report = sanitizeEngineConfigDir(mirror), out2 = [];
          for (let f of report.files) {
            let name40 = path42.basename(f.file), quarantineName = path42.basename(f.quarantinedCopy);
            if (!/^[A-Za-z0-9._-]+$/.test(quarantineName)) continue;
            let target = `${rel}/${name40}`, quarantine = `${rel}/${quarantineName}`;
            fs36.existsSync(f.file) ? (await this.writeFile(distro, quarantine, files.get(name40)), await this.writeFile(distro, target, fs36.readFileSync(f.file))) : await host.exec(distro, ["/bin/sh", "-c", MOVE_FILE_SCRIPT, "sh", target, quarantine], { timeoutMs: 3e4 }), out2.push({ file: `${dir}/${name40}`, removedKeys: f.removedKeys });
          }
          return out2;
        } finally {
          fs36.rmSync(mirror, { recursive: !0, force: !0 });
        }
      }
      async writeFile(distro, target, data) {
        let res = await this.opts.host.exec(distro, ["/bin/sh", "-c", WRITE_FILE_SCRIPT, "sh", target], { stdin: data, timeoutMs: 3e4 });
        if (res.exitCode !== 0) throw new WorkbenchError("ENGINE_START_FAILED", "could not clean the engine settings in WSL", { hint: "wsl_config_dir_failed", detail: res.stderr.slice(-300) || null });
      }
    };

export { CONFIG_FILES, IPV4, MOVE_FILE_SCRIPT, WRITE_FILE_SCRIPT, WSL_FACTS_SCRIPT, WslPreparer, configReadScript, parseWslFacts, wslConfigDir, wslFailure };
