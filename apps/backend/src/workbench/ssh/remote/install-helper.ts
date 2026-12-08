// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../errors";
import { HELPER_VERSION } from "./protocol";

import { createHash as createHash33 } from "node:crypto";
function launcherScript(version4) {
  if (!/^\d+\.\d+\.\d+$/.test(version4)) throw new Error("invalid helper version");
  return [
    "#!/bin/sh",
    "# Fluxgate remote helper launcher (generated; do not edit).",
    `V=${version4}`,
    'H="$HOME/.fluxgate/remote/helper/$V/host.mjs"',
    'for R in "$HOME/.fluxgate/remote/runtime/node/bin/node" "$(command -v node 2>/dev/null)"; do',
    `  if [ -n "$R" ] && [ -x "$R" ] && "$R" -e 'process.exit(Number(process.versions.node.split(".")[0])>=18?0:1)' >/dev/null 2>&1; then`,
    '    exec "$R" "$H" "$@"',
    "  fi",
    "done",
    'echo "FLUXGATE_ERR=HELPER_RUNTIME_MISSING" >&2',
    "exit 127",
    ""
  ].join(`
`);
}
function helperCheckScript(version4) {
  return [
    "# FLUXGATE_SCRIPT=helper_check",
    "echo FLUXGATE_READY",
    "umask 077",
    `F="$HOME/.fluxgate/remote/helper/${version4}/host.mjs"`,
    `sum() { ${SHA}; }`,
    'if [ -f "$F" ]; then echo "FLUXGATE_HELPER_SUM=$(sum "$F")"; else echo FLUXGATE_HELPER_SUM=none; fi',
    'L="$HOME/.fluxgate/remote/bin/fluxgate-remote-host"',
    'if [ -x "$L" ]; then echo "FLUXGATE_LAUNCHER_SUM=$(sum "$L")"; else echo FLUXGATE_LAUNCHER_SUM=none; fi',
    'N=""; for R in "$HOME/.fluxgate/remote/runtime/node/bin/node" "$(command -v node 2>/dev/null)"; do',
    '  if [ -n "$R" ] && [ -x "$R" ]; then N=$("$R" -e "process.stdout.write(process.versions.node)" 2>/dev/null) && break; fi',
    "done",
    'echo "FLUXGATE_RUNTIME=${N:-none}"',
    ""
  ].join(`
`);
}
function helperReceiveCommand(version4) {
  return `umask 077; mkdir -p "$HOME/.fluxgate/remote/helper/${version4}" "$HOME/.fluxgate/remote/bin" && echo FLUXGATE_READY && cat > "$HOME/.fluxgate/remote/helper/${version4}/host.mjs.part"`;
}
function helperFinishScript(version4, sha2566, launcher) {
  if (!/^[0-9a-f]{64}$/.test(sha2566)) throw new Error("invalid sha256");
  return [
    "# FLUXGATE_SCRIPT=helper_finish",
    "echo FLUXGATE_READY",
    "umask 077",
    `D="$HOME/.fluxgate/remote/helper/${version4}"`,
    `sum() { ${SHA}; }`,
    `if [ "$(sum "$D/host.mjs.part")" != "${sha2566}" ]; then rm -f "$D/host.mjs.part"; echo FLUXGATE_ERR=HELPER_CHECKSUM_MISMATCH; exit 0; fi`,
    'mv -f "$D/host.mjs.part" "$D/host.mjs" && chmod 600 "$D/host.mjs"',
    'L="$HOME/.fluxgate/remote/bin/fluxgate-remote-host"',
    `cat > "$L.part" <<'FLUXGATE_LAUNCHER_EOF'`,
    launcher.trimEnd(),
    "FLUXGATE_LAUNCHER_EOF",
    'chmod 700 "$L.part" && mv -f "$L.part" "$L"',
    'chmod 700 "$HOME/.fluxgate" "$HOME/.fluxgate/remote" "$HOME/.fluxgate/remote/bin" "$HOME/.fluxgate/remote/helper" 2>/dev/null',
    "echo FLUXGATE_HELPER_INSTALLED",
    ""
  ].join(`
`);
}
function sha2565(b) {
  return createHash33("sha256").update(b).digest("hex");
}
async function ensureHelperInstalled(transport, bundle) {
  let version4 = bundle.version || HELPER_VERSION, want = sha2565(bundle.bytes), launcher = launcherScript(version4), check3 = await transport.exec("/bin/sh -s", { stdin: helperCheckScript(version4), timeoutMs: 6e4, phase: "prepare_remote" });
  if (!/^FLUXGATE_READY$/m.test(check3.stdout)) throw new WorkbenchError("ENGINE_START_FAILED", "remote shell did not run our script", { hint: "ssh_shell_broken" });
  let runtimeRaw = /^FLUXGATE_RUNTIME=(.*)$/m.exec(check3.stdout)?.[1] ?? "none", runtime = runtimeRaw === "none" ? null : runtimeRaw;
  if (!runtime || Number(runtime.split(".")[0]) < 18)
    throw new WorkbenchError("ENGINE_START_FAILED", "no JavaScript runtime for the remote helper", { hint: "ssh_helper_runtime_missing", detail: runtime });
  let have = /^FLUXGATE_HELPER_SUM=([0-9a-f]{64}|none)$/m.exec(check3.stdout)?.[1], haveLauncher = /^FLUXGATE_LAUNCHER_SUM=([0-9a-f]{64}|none)$/m.exec(check3.stdout)?.[1];
  if (have === want && haveLauncher === sha2565(launcher)) return { version: version4, action: "already_installed", runtime };
  let up2 = await transport.exec(helperReceiveCommand(version4), { stdin: bundle.bytes, timeoutMs: 10 * 6e4, phase: "prepare_remote" });
  if (up2.exitCode !== 0 || !/^FLUXGATE_READY$/m.test(up2.stdout)) {
    let text9 = `${up2.stderr}
${up2.stdout}`, hint = /No space left|Disk quota/i.test(text9) ? "ssh_enospc" : "ssh_helper_upload_failed";
    throw new WorkbenchError("ENGINE_START_FAILED", "helper upload failed", { hint, detail: up2.stderr.slice(-500) || null });
  }
  let fin = await transport.exec("/bin/sh -s", { stdin: helperFinishScript(version4, want, launcher), timeoutMs: 6e4, phase: "prepare_remote" });
  if (/FLUXGATE_ERR=HELPER_CHECKSUM_MISMATCH/.test(fin.stdout)) throw new WorkbenchError("ENGINE_START_FAILED", "helper checksum mismatch after upload", { hint: "ssh_helper_checksum" });
  if (!/^FLUXGATE_HELPER_INSTALLED$/m.test(fin.stdout)) throw new WorkbenchError("ENGINE_START_FAILED", "helper install did not finish", { hint: "ssh_helper_upload_failed", detail: fin.stderr.slice(-500) || null });
  return { version: version4, action: "installed", runtime };
}
let SHA, REMOVE_REMOTE_FOLDER_SCRIPT;


    SHA = `if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | awk '{print $1}'; else shasum -a 256 "$1" | awk '{print $1}'; fi`;
    REMOVE_REMOTE_FOLDER_SCRIPT = [
      "# FLUXGATE_SCRIPT=remove_remote_folder",
      "echo FLUXGATE_READY",
      'if [ -d "$HOME/.fluxgate/remote" ]; then rm -rf "$HOME/.fluxgate/remote" && echo FLUXGATE_REMOVED; else echo FLUXGATE_NOTHING; fi',
      ""
    ].join(`
`);

export { REMOVE_REMOTE_FOLDER_SCRIPT, SHA, ensureHelperInstalled, helperCheckScript, helperFinishScript, helperReceiveCommand, launcherScript, sha2565 };
